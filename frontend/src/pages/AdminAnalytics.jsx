import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import {
  BarChart3,
  Users,
  Globe,
  TrendingUp,
  DollarSign,
  Shield,
  Trash2,
  Sparkles,
  Layers,
  MapPin,
  Clock,
  PlusCircle,
  Edit,
  Save,
  CheckCircle,
} from 'lucide-react';

const AdminAnalytics = () => {
  const [activeTab, setActiveTab] = useState('analytics');
  const [analyticsData, setAnalyticsData] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [citiesList, setCitiesList] = useState([]);
  const [loading, setLoading] = useState(true);

  const [fetchError, setFetchError] = useState(null);

  // New City Form State
  const [showAddCityModal, setShowAddCityModal] = useState(false);
  const [newCityForm, setNewCityForm] = useState({
    name: '',
    country: '',
    region: 'Asia',
    costIndex: 'Medium',
    popularity: 85,
    image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80',
    description: '',
  });

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      setFetchError(null);

      const [analyticsRes, usersRes, citiesRes] = await Promise.all([
        api.get('/admin/analytics', { timeout: 8000 }).catch((err) => {
          console.warn('Analytics request timeout/error, using safe fallback structure:', err);
          return {
            data: {
              metrics: { totalUsers: 0, totalTrips: 0, totalCities: 0, totalPlatformBudget: 0 },
              charts: {
                tripStatusData: [
                  { name: 'Upcoming', value: 0, color: '#3B82F6' },
                  { name: 'Ongoing', value: 0, color: '#10B981' },
                  { name: 'Completed', value: 0, color: '#8B5CF6' },
                ],
                popularCities: [],
                userGrowthData: [],
              },
              popularActivities: [],
            },
          };
        }),
        api.get('/admin/users').catch((err) => {
          console.warn('Users fetch error:', err);
          return { data: [] };
        }),
        api.get('/cities').catch((err) => {
          console.warn('Cities fetch error:', err);
          return { data: [] };
        }),
      ]);

      if (analyticsRes && analyticsRes.data) {
        setAnalyticsData(analyticsRes.data);
      } else {
        setFetchError('Failed to load analytics data from server.');
      }

      setUsersList(usersRes.data || []);
      setCitiesList(citiesRes.data || []);
    } catch (err) {
      console.error('Error loading admin data:', err);
      setFetchError(err.message || 'Unable to connect to administrative analytics backend.');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleToggle = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    const actionName = newRole === 'admin' ? 'Promote to Admin' : 'Demote to Regular User';

    if (window.confirm(`Are you sure you want to ${actionName}?`)) {
      try {
        const { data } = await api.put(`/admin/users/${userId}/role`, { role: newRole });
        setUsersList(usersList.map((u) => (u._id === userId ? { ...u, role: data.role } : u)));
      } catch (err) {
        console.error('Error toggling role:', err);
      }
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user and associated trips?')) {
      try {
        await api.delete(`/admin/users/${userId}`);
        setUsersList(usersList.filter((u) => u._id !== userId));
      } catch (err) {
        console.error('Delete user error:', err);
      }
    }
  };

  const handleCostIndexChange = async (cityId, newCostIndex) => {
    try {
      const { data } = await api.put(`/admin/cities/${cityId}`, { costIndex: newCostIndex });
      setCitiesList(citiesList.map((c) => (c._id === cityId ? { ...c, costIndex: data.costIndex } : c)));
    } catch (err) {
      console.error('Error updating city cost index:', err);
    }
  };

  const handleDeleteCity = async (cityId) => {
    if (window.confirm('Are you sure you want to delete this city destination?')) {
      try {
        await api.delete(`/admin/cities/${cityId}`);
        setCitiesList(citiesList.filter((c) => c._id !== cityId));
      } catch (err) {
        console.error('Delete city error:', err);
      }
    }
  };

  const handleAddCitySubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/admin/cities', newCityForm);
      setCitiesList([data, ...citiesList]);
      setShowAddCityModal(false);
      setNewCityForm({
        name: '',
        country: '',
        region: 'Asia',
        costIndex: 'Medium',
        popularity: 85,
        image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80',
        description: '',
      });
    } catch (err) {
      console.error('Error adding city:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!analyticsData) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4 text-center p-6">
        <div className="p-4 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20 max-w-md">
          <h3 className="font-bold text-lg text-white mb-1">Analytics Error</h3>
          <p className="text-xs text-slate-300 mb-4">{fetchError || 'Unable to load analytics metrics.'}</p>
          <button
            onClick={fetchAdminData}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs shadow-md"
          >
            Retry Loading Analytics
          </button>
        </div>
      </div>
    );
  }

  const { metrics, charts, popularActivities } = analyticsData;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 space-y-8">
      {/* Top Banner */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold mb-2 border border-indigo-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Screen 12: Admin Panel & Analytics</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">Administrative Intelligence & Management</h1>
            <p className="text-sm text-slate-400 mt-1">
              Visual data representations of platform metrics, popular destinations, user trends, and dynamic city/cost management.
            </p>
          </div>
        </div>

        {/* Overview Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold flex items-center space-x-1.5">
              <Users className="w-4 h-4 text-indigo-400" />
              <span>Total Platform Users</span>
            </span>
            <p className="text-3xl font-extrabold text-white">{metrics.totalUsers}</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold flex items-center space-x-1.5">
              <Layers className="w-4 h-4 text-purple-400" />
              <span>Total Created Trips</span>
            </span>
            <p className="text-3xl font-extrabold text-purple-400">{metrics.totalTrips}</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold flex items-center space-x-1.5">
              <Globe className="w-4 h-4 text-emerald-400" />
              <span>Active Cities</span>
            </span>
            <p className="text-3xl font-extrabold text-emerald-400">{citiesList.length || metrics.totalCities}</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold flex items-center space-x-1.5">
              <DollarSign className="w-4 h-4 text-amber-400" />
              <span>Total Planned Budget</span>
            </span>
            <p className="text-3xl font-extrabold text-amber-400">${metrics.totalPlatformBudget}</p>
          </div>
        </div>

        {/* Management Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-800 pt-4 text-xs font-bold">
          {[
            { id: 'analytics', label: 'User Trends & Visual Charts', icon: BarChart3 },
            { id: 'users', label: 'Manage Users & Roles', icon: Users },
            { id: 'cities', label: 'Manage Cities & Cost Index', icon: Globe },
            { id: 'activities', label: 'Popular Activities', icon: Clock },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl transition-all ${
                  active
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'text-slate-400 hover:text-white bg-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: Visual Charts & Analytics */}
      {activeTab === 'analytics' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Pie Chart */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                <PieChart className="w-5 h-5 text-indigo-400" />
                <span>Trip Status Distribution (Pie Chart)</span>
              </h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={charts.tripStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={5}
                      dataKey="value"
                      label
                    >
                      {charts.tripStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Bar Chart */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                <BarChart3 className="w-5 h-5 text-emerald-400" />
                <span>Top Destinations by Stop Count (Bar Chart)</span>
              </h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={charts.popularCities}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }} />
                    <Bar dataKey="count" fill="#6366f1" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Line Chart */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-purple-400" />
              <span>User Growth & Trip Creation Trends (Line Graph)</span>
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts.userGrowthData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }} />
                  <Legend />
                  <Line type="monotone" dataKey="users" stroke="#818cf8" strokeWidth={3} />
                  <Line type="monotone" dataKey="trips" stroke="#34d399" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Manage Users */}
      {activeTab === 'users' && (
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <Users className="w-5 h-5 text-indigo-400" />
            <span>Registered Users & Role Management</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900 text-slate-400 uppercase font-semibold">
                <tr>
                  <th className="p-3">User</th>
                  <th className="p-3">Email/Username</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Joined Date</th>
                  <th className="p-3 text-right">Role Actions</th>
                  <th className="p-3 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {usersList.map((u) => {
                  const isAdmin = u.role === 'admin';
                  return (
                    <tr key={u._id} className="hover:bg-slate-900/50">
                      <td className="p-3 flex items-center space-x-3">
                        <img src={u.profileImage} alt={u.firstName} className="w-8 h-8 rounded-full object-cover" />
                        <span className="font-bold text-white">{u.firstName} {u.lastName}</span>
                      </td>
                      <td className="p-3 font-mono text-indigo-300">{u.email}</td>
                      <td className="p-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            isAdmin
                              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {u.role || 'user'}
                        </span>
                      </td>
                      <td className="p-3">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleRoleToggle(u._id, u.role)}
                          className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-colors ${
                            isAdmin
                              ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20'
                          }`}
                        >
                          {isAdmin ? 'Demote to User' : 'Promote to Admin'}
                        </button>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleDeleteUser(u._id)}
                          className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg"
                          title="Delete User"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Manage Cities & Cost Index */}
      {activeTab === 'cities' && (
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                <Globe className="w-5 h-5 text-emerald-400" />
                <span>Manage Cities & Dynamic Cost Index</span>
              </h3>
              <p className="text-xs text-slate-400">Dynamically update city cost categories (Low, Medium, High) and add new destinations</p>
            </div>

            <button
              onClick={() => setShowAddCityModal(true)}
              className="gradient-button text-white px-5 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 shadow-md shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add New City Destination</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {citiesList.map((city) => (
              <div key={city._id} className="glass-card rounded-2xl overflow-hidden border border-slate-800 flex flex-col justify-between">
                <div className="h-36 relative">
                  <img
                    src={city.image}
                    alt={city.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=500&q=80';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
                  <div className="absolute bottom-2 left-3">
                    <h4 className="font-bold text-base text-white">{city.name}</h4>
                    <p className="text-xs text-slate-300">{city.country} • {city.region}</p>
                  </div>
                </div>

                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between text-xs">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-semibold">Cost Index Category:</span>
                      <select
                        value={city.costIndex}
                        onChange={(e) => handleCostIndexChange(city._id, e.target.value)}
                        className={`px-2.5 py-1 rounded-lg font-bold text-xs focus:outline-none cursor-pointer ${
                          city.costIndex === 'High'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : city.costIndex === 'Medium'
                            ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        }`}
                      >
                        <option value="Low" className="bg-slate-900 text-white">Low Cost</option>
                        <option value="Medium" className="bg-slate-900 text-white">Medium Cost</option>
                        <option value="High" className="bg-slate-900 text-white">High Cost</option>
                      </select>
                    </div>

                    <div className="flex justify-between text-slate-400">
                      <span>Popularity Rating:</span>
                      <span className="font-bold text-white">{city.popularity}/100</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex justify-end">
                    <button
                      onClick={() => handleDeleteCity(city._id)}
                      className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg flex items-center space-x-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Popular Activities */}
      {activeTab === 'activities' && (
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center space-x-2">
              <Clock className="w-5 h-5 text-purple-400" />
              <span>Popular Booked Activities</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Dynamic platform usage metrics aggregated from activities added across user trip itineraries.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {popularActivities.map((act) => (
              <div key={act.id} className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex justify-between items-center">
                <div className="space-y-1">
                  <h4 className="font-bold text-sm text-white">{act.name}</h4>
                  <p className="text-slate-400 flex items-center space-x-2">
                    <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{act.cityName}</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded-md">{act.category}</span>
                  </p>
                </div>

                <div className="text-right space-y-1.5 shrink-0">
                  <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-[11px] font-bold">
                    <TrendingUp className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{act.bookingCount || 0} {act.bookingCount === 1 ? 'Booking' : 'Bookings'}</span>
                  </div>
                  <div className="font-extrabold text-emerald-400 text-sm">
                    ${act.cost}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add City Modal */}
      {showAddCityModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 rounded-3xl max-w-md w-full space-y-4 border border-slate-700">
            <h3 className="text-lg font-bold text-white flex items-center space-x-2">
              <Globe className="w-5 h-5 text-emerald-400" />
              <span>Add Global City Destination</span>
            </h3>

            <form onSubmit={handleAddCitySubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">City Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Kyoto"
                    required
                    value={newCityForm.name}
                    onChange={(e) => setNewCityForm({ ...newCityForm, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">Country</label>
                  <input
                    type="text"
                    placeholder="e.g. Japan"
                    required
                    value={newCityForm.country}
                    onChange={(e) => setNewCityForm({ ...newCityForm, country: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">Region</label>
                  <select
                    value={newCityForm.region}
                    onChange={(e) => setNewCityForm({ ...newCityForm, region: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white"
                  >
                    <option value="Asia">Asia</option>
                    <option value="Europe">Europe</option>
                    <option value="Middle East">Middle East</option>
                    <option value="Americas">Americas</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">Cost Index</label>
                  <select
                    value={newCityForm.costIndex}
                    onChange={(e) => setNewCityForm({ ...newCityForm, costIndex: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white"
                  >
                    <option value="Low">Low Cost</option>
                    <option value="Medium">Medium Cost</option>
                    <option value="High">High Cost</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={newCityForm.image}
                  onChange={(e) => setNewCityForm({ ...newCityForm, image: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">Description</label>
                <textarea
                  rows="2"
                  placeholder="Brief overview of city..."
                  value={newCityForm.description}
                  onChange={(e) => setNewCityForm({ ...newCityForm, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none"
                ></textarea>
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddCityModal(false)}
                  className="w-1/2 py-2 bg-slate-800 text-slate-300 font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2 gradient-button text-white font-semibold rounded-xl"
                >
                  Save City
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAnalytics;

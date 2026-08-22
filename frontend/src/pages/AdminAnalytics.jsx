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
} from 'lucide-react';

const AdminAnalytics = () => {
  const [activeTab, setActiveTab] = useState('analytics');
  const [analyticsData, setAnalyticsData] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [analyticsRes, usersRes] = await Promise.all([
        api.get('/analytics', { baseURL: '/api/admin' }),
        api.get('/users', { baseURL: '/api/admin' }),
      ]);
      setAnalyticsData(analyticsRes.data);
      setUsersList(usersRes.data);
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user and associated trips?')) {
      try {
        await api.delete(`/users/${userId}`, { baseURL: '/api/admin' });
        setUsersList(usersList.filter((u) => u._id !== userId));
      } catch (err) {
        console.error('Delete user error:', err);
      }
    }
  };

  if (loading || !analyticsData) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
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
            <h1 className="text-3xl font-extrabold text-white">Administrative Intelligence & Analytics</h1>
            <p className="text-sm text-slate-400 mt-1">
              Visual data representations of platform metrics, popular destinations, user trends, and account management.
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
            <p className="text-3xl font-extrabold text-emerald-400">{metrics.totalCities}</p>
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
        <div className="flex items-center space-x-2 border-t border-slate-800 pt-4 text-xs font-bold">
          {[
            { id: 'analytics', label: 'User Trends & Visual Charts', icon: BarChart3 },
            { id: 'users', label: 'Manage Users', icon: Users },
            { id: 'cities', label: 'Popular Cities', icon: Globe },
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
            {/* Pie Chart: Trip Status Distribution */}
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

            {/* Bar Chart: Destination Popularity */}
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

          {/* Line Chart: Platform Growth */}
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
            <span>Registered Users Management</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900 text-slate-400 uppercase font-semibold">
                <tr>
                  <th className="p-3">User</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Location</th>
                  <th className="p-3">Joined Date</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {usersList.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-900/50">
                    <td className="p-3 flex items-center space-x-3">
                      <img src={u.profileImage} alt={u.firstName} className="w-8 h-8 rounded-full object-cover" />
                      <span className="font-bold text-white">{u.firstName} {u.lastName}</span>
                    </td>
                    <td className="p-3 font-mono text-indigo-300">{u.email}</td>
                    <td className="p-3">{u.city || 'N/A'}, {u.country || 'N/A'}</td>
                    <td className="p-3">{new Date(u.createdAt).toLocaleDateString()}</td>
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
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Popular Cities */}
      {activeTab === 'cities' && (
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <Globe className="w-5 h-5 text-emerald-400" />
            <span>Popular Cities Ranking</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {charts.popularCities.map((city, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="w-7 h-7 rounded-lg bg-indigo-600/20 text-indigo-300 font-bold text-xs flex items-center justify-center">
                    #{idx + 1}
                  </span>
                  <div>
                    <h4 className="font-bold text-sm text-white">{city.name}</h4>
                    <p className="text-[11px] text-slate-400">{city.count} Trip Inclusion Stops</p>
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
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <Clock className="w-5 h-5 text-purple-400" />
            <span>Popular Booked Activities</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {popularActivities.map((act) => (
              <div key={act.id} className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-sm text-white">{act.name}</h4>
                  <p className="text-slate-400 flex items-center space-x-2 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{act.cityName}</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded-md">{act.category}</span>
                  </p>
                </div>
                <div className="text-right font-bold text-emerald-400 text-sm">
                  ${act.cost}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAnalytics;

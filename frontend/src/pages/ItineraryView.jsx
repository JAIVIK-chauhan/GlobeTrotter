import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import {
  Compass,
  Calendar,
  MapPin,
  Clock,
  DollarSign,
  PieChart,
  Plus,
  Share2,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  CreditCard,
  Edit,
  Tag,
  TrendingDown,
  Trash2,
} from 'lucide-react';

const ItineraryView = () => {
  const { tripId } = useParams();

  const [tripData, setTripData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [expenseForm, setExpenseForm] = useState({
    category: 'transport',
    description: '',
    amount: '',
  });

  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    fetchTripDetails();
  }, [tripId]);

  const fetchTripDetails = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/detail/${tripId}`, { baseURL: '/api/trips' });
      setTripData(data);
    } catch (err) {
      console.error('Fetch trip detail error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!expenseForm.amount) return;

    try {
      await api.post(`/trips/${tripId}/expenses`, expenseForm);
      setExpenseForm({ category: 'transport', description: '', amount: '' });
      setShowExpenseModal(false);
      fetchTripDetails();
    } catch (err) {
      console.error('Add expense error:', err);
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    try {
      await api.delete(`/trips/${tripId}/expenses/${expenseId}`);
      fetchTripDetails();
    } catch (err) {
      console.error('Delete expense error:', err);
    }
  };

  const handleCopyShareCode = () => {
    if (tripData?.trip?.shareCode) {
      navigator.clipboard.writeText(tripData.trip.shareCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 3000);
    }
  };

  if (loading || !tripData) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const { trip, analytics } = tripData;

  // Calculate budget percentage spent
  const percentageSpent = analytics.totalBudget > 0 ? Math.min(100, Math.round((analytics.grandTotalSpent / analytics.totalBudget) * 100)) : 0;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 space-y-10">
      {/* Hero Header */}
      <div className="relative rounded-3xl overflow-hidden glass-panel border border-slate-800 p-8 shadow-2xl">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-overlay pointer-events-none"
          style={{ backgroundImage: `url(${trip.coverImage})` }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-transparent"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold border border-indigo-500/30">
                Screen 9: Itinerary View & Budget
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase border border-emerald-500/30">
                {trip.status}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-white">{trip.name}</h1>
            <p className="text-sm text-slate-300 max-w-2xl">{trip.description}</p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-2">
              <span className="flex items-center space-x-1">
                <Calendar className="w-4 h-4 text-indigo-400" />
                <span>
                  {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                </span>
              </span>
              <span className="flex items-center space-x-1">
                <MapPin className="w-4 h-4 text-emerald-400" />
                <span>{trip.stops ? trip.stops.length : 0} City Stops</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={handleCopyShareCode}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center justify-center space-x-2"
            >
              <Share2 className="w-4 h-4 text-indigo-400" />
              <span>{copiedCode ? 'Code Copied!' : `Share Code: ${trip.shareCode}`}</span>
            </button>

            <Link
              to={`/builder/${trip._id}`}
              className="w-full sm:w-auto gradient-button text-white px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 shadow-lg"
            >
              <Edit className="w-4 h-4" />
              <span>Edit Builder</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Financial Budget & Analytics Summary Section */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center space-x-2">
              <DollarSign className="w-5 h-5 text-emerald-400" />
              <span>Combined Financial Budget Breakdown</span>
            </h2>
            <p className="text-xs text-slate-400">Track total budget limits vs aggregated stop costs & expenses</p>
          </div>

          <button
            onClick={() => setShowExpenseModal(true)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Add Expense</span>
          </button>
        </div>

        {/* Budget Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Total Budget</span>
            <p className="text-2xl font-extrabold text-white">${analytics.totalBudget}</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Total Spent</span>
            <p className="text-2xl font-extrabold text-indigo-400">${analytics.grandTotalSpent}</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Remaining</span>
            <p
              className={`text-2xl font-extrabold ${
                analytics.isOverBudget ? 'text-rose-400' : 'text-emerald-400'
              }`}
            >
              ${analytics.remainingBudget}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Budget Health</span>
            <div className="flex items-center space-x-2 pt-1">
              {analytics.isOverBudget ? (
                <span className="px-2.5 py-1 rounded-md bg-rose-500/20 text-rose-300 text-xs font-bold flex items-center space-x-1 border border-rose-500/30">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Over Budget</span>
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 text-xs font-bold flex items-center space-x-1 border border-emerald-500/30">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>On Track</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-slate-400">Budget Usage ({percentageSpent}%)</span>
            <span className="text-white">${analytics.grandTotalSpent} / ${analytics.totalBudget}</span>
          </div>
          <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                analytics.isOverBudget ? 'bg-rose-500' : 'bg-gradient-to-r from-indigo-500 to-emerald-400'
              }`}
              style={{ width: `${percentageSpent}%` }}
            ></div>
          </div>
        </div>

        {/* Category Breakdown & Expense Items */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-200">Expenses by Category</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              {Object.entries(analytics.expensesByCategory).map(([cat, amt]) => (
                <div key={cat} className="p-3 bg-slate-900 rounded-xl border border-slate-800/80 flex justify-between items-center">
                  <span className="capitalize text-slate-300">{cat}</span>
                  <span className="font-bold text-white">${amt}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-200">Logged Expense Log</h3>
            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
              {trip.expenses && trip.expenses.length > 0 ? (
                trip.expenses.map((exp) => (
                  <div
                    key={exp._id}
                    className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 flex justify-between items-center text-xs"
                  >
                    <div>
                      <span className="font-semibold text-white capitalize">{exp.category}: </span>
                      <span className="text-slate-300">{exp.description || 'General expense'}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-emerald-400">${exp.amount}</span>
                      <button
                        onClick={() => handleDeleteExpense(exp._id)}
                        className="text-slate-500 hover:text-rose-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 italic">No additional expenses logged yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Day-Wise / Stop Itinerary Schedule Blocks */}
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
            <Compass className="w-6 h-6 text-indigo-400" />
            <span>Day-Wise Schedule Matrix</span>
          </h2>
          <p className="text-sm text-slate-400">Sequential view of city stops and physical activity blocks with time & cost arrows</p>
        </div>

        <div className="space-y-8">
          {trip.stops && trip.stops.length > 0 ? (
            trip.stops.map((stop, stopIdx) => {
              const cityName = stop.city ? (typeof stop.city === 'object' ? stop.city.name : 'City') : 'City';
              const countryName = stop.city ? (typeof stop.city === 'object' ? stop.city.country : '') : '';
              const cityImage = stop.city ? (typeof stop.city === 'object' ? stop.city.image : '') : '';

              return (
                <div key={stop._id || stopIdx} className="glass-card rounded-3xl overflow-hidden border border-slate-800">
                  {/* City Header */}
                  <div className="relative p-6 sm:p-8 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center space-x-4">
                      {cityImage && (
                        <img src={cityImage} alt={cityName} className="w-16 h-16 rounded-2xl object-cover ring-2 ring-indigo-500/30" />
                      )}
                      <div>
                        <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                          Stop {stopIdx + 1} Destination
                        </span>
                        <h3 className="text-2xl font-extrabold text-white">{cityName}, {countryName}</h3>
                        <p className="text-xs text-slate-300 flex items-center space-x-1 mt-1">
                          <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                          <span>
                            {new Date(stop.startDate).toLocaleDateString()} to {new Date(stop.endDate).toLocaleDateString()}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 text-xs bg-slate-950/70 p-3 rounded-2xl border border-slate-800">
                      <span className="text-slate-400">Allocated Budget:</span>
                      <span className="font-extrabold text-emerald-400 text-sm">${stop.budget || 0}</span>
                    </div>
                  </div>

                  {/* Physical Activity Blocks */}
                  <div className="p-6 sm:p-8 space-y-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Scheduled Activities</h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {stop.activities && stop.activities.length > 0 ? (
                        stop.activities.map((act, actIdx) => (
                          <div
                            key={actIdx}
                            className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-start justify-between space-x-4 hover:border-indigo-500/40 transition-colors"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center space-x-2">
                                <Clock className="w-4 h-4 text-indigo-400" />
                                <span className="text-xs font-semibold text-indigo-300">{act.time || '10:00 AM'}</span>
                              </div>
                              <h5 className="font-bold text-base text-white">{act.name}</h5>
                              {act.notes && <p className="text-xs text-slate-400">{act.notes}</p>}
                            </div>

                            <div className="text-right shrink-0">
                              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/20">
                                <span>${act.cost || 0}</span>
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-slate-500 italic col-span-2">No activities scheduled yet for this stop.</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-sm text-slate-400 italic">No itinerary stops defined.</p>
          )}
        </div>
      </div>

      {/* Add Expense Modal */}
      {showExpenseModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 rounded-2xl max-w-md w-full space-y-4 border border-slate-700">
            <h3 className="text-lg font-bold text-white">Add Travel Expense</h3>
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Category</label>
                <select
                  value={expenseForm.category}
                  onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs"
                >
                  <option value="transport">Transport</option>
                  <option value="accommodation">Accommodation</option>
                  <option value="food">Food</option>
                  <option value="activity">Activity</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Description</label>
                <input
                  type="text"
                  placeholder="e.g. Flight ticket / Hotel stay"
                  value={expenseForm.description}
                  onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Amount ($)</label>
                <input
                  type="number"
                  placeholder="150"
                  required
                  value={expenseForm.amount}
                  onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-emerald-400 font-semibold text-xs"
                />
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowExpenseModal(false)}
                  className="w-1/2 py-2 bg-slate-800 text-slate-300 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2 gradient-button text-white text-xs font-semibold rounded-xl"
                >
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItineraryView;

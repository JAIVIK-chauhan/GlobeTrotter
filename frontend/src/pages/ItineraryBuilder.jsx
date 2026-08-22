import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import {
  Compass,
  MapPin,
  Calendar,
  DollarSign,
  Plus,
  Trash2,
  MoveUp,
  MoveDown,
  Save,
  Sparkles,
  Hotel,
  Clock,
  ArrowRight,
  CheckCircle,
  PlusCircle,
} from 'lucide-react';

const ItineraryBuilder = () => {
  const { tripId } = useParams();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [stops, setStops] = useState([]);
  const [allCities, setAllCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchTripAndCities = async () => {
      try {
        setLoading(true);
        const [tripRes, citiesRes] = await Promise.all([
          api.get(`/trips/detail/${tripId}`),
          api.get('/cities'),
        ]);

        setTrip(tripRes.data.trip);
        setStops(tripRes.data.trip.stops || []);
        setAllCities(citiesRes.data);
      } catch (err) {
        console.error('Error fetching itinerary data:', err);
      } finally {
        setLoading(false);
      }
    };

    if (tripId) {
      fetchTripAndCities();
    }
  }, [tripId]);

  const handleAddStopSection = () => {
    if (allCities.length === 0) return;
    const defaultCity = allCities[0];

    const newStop = {
      city: defaultCity._id,
      startDate: trip ? trip.startDate : new Date().toISOString(),
      endDate: trip ? trip.endDate : new Date().toISOString(),
      stopOrder: stops.length + 1,
      budget: 300,
      activities: defaultCity.activities
        ? defaultCity.activities.map((a) => ({
            activityId: a._id,
            name: a.name,
            time: '10:00 AM',
            cost: a.estimatedCost || 0,
            notes: a.description || '',
          }))
        : [],
    };

    setStops([...stops, newStop]);
  };

  const handleRemoveStop = (index) => {
    const updated = stops.filter((_, idx) => idx !== index);
    // Recalculate order
    const reordered = updated.map((s, idx) => ({ ...s, stopOrder: idx + 1 }));
    setStops(reordered);
  };

  const handleMoveStop = (index, direction) => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === stops.length - 1) return;

    const newStops = [...stops];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const temp = newStops[index];
    newStops[index] = newStops[targetIdx];
    newStops[targetIdx] = temp;

    // Recalculate order
    const reordered = newStops.map((s, idx) => ({ ...s, stopOrder: idx + 1 }));
    setStops(reordered);
  };

  const handleStopChange = (index, field, value) => {
    const newStops = [...stops];
    newStops[index][field] = value;
    setStops(newStops);
  };

  const handleAddActivity = (stopIndex) => {
    const newStops = [...stops];
    newStops[stopIndex].activities.push({
      name: 'New Custom Activity',
      time: '12:00 PM',
      cost: 20,
      notes: 'Custom planned activity block',
    });
    setStops(newStops);
  };

  const handleRemoveActivity = (stopIndex, actIndex) => {
    const newStops = [...stops];
    newStops[stopIndex].activities.splice(actIndex, 1);
    setStops(newStops);
  };

  const handleActivityChange = (stopIndex, actIndex, field, value) => {
    const newStops = [...stops];
    newStops[stopIndex].activities[actIndex][field] = value;
    setStops(newStops);
  };

  const handleSaveItinerary = async () => {
    try {
      setSaving(true);
      await api.put(`/trips/${tripId}`, { stops });
      navigate(`/itinerary/${tripId}`);
    } catch (err) {
      console.error('Error saving itinerary:', err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 space-y-8">
      {/* Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-800">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold mb-2 border border-indigo-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Screen 5: Interactive Itinerary Builder</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{trip?.name}</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Organize destination stops, adjust section budgets, and structure day-wise activity blocks.
          </p>
        </div>

        <button
          onClick={handleSaveItinerary}
          disabled={saving}
          className="gradient-button text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center space-x-2 shadow-lg shadow-indigo-600/30 shrink-0"
        >
          {saving ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save & View Itinerary</span>
            </>
          )}
        </button>
      </div>

      {/* Sections / Stops List */}
      <div className="space-y-6">
        {stops.map((stop, index) => {
          const selectedCityObj = allCities.find(
            (c) => c._id === (typeof stop.city === 'object' ? stop.city._id : stop.city)
          );

          return (
            <div
              key={index}
              className="glass-card p-6 rounded-2xl border border-slate-800 space-y-6 relative group"
            >
              {/* Stop Top Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div className="flex items-center space-x-3">
                  <span className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 font-bold text-sm flex items-center justify-center">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-indigo-400" />
                      <span>{selectedCityObj ? selectedCityObj.name : 'Destination Stop'}</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      {selectedCityObj ? selectedCityObj.country : ''}
                    </p>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleMoveStop(index, 'up')}
                    disabled={index === 0}
                    title="Move Section Up"
                    className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg disabled:opacity-30"
                  >
                    <MoveUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleMoveStop(index, 'down')}
                    disabled={index === stops.length - 1}
                    title="Move Section Down"
                    className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg disabled:opacity-30"
                  >
                    <MoveDown className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleRemoveStop(index)}
                    title="Remove Section"
                    className="p-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Stop Metadata Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                    Select City Destination
                  </label>
                  <select
                    value={typeof stop.city === 'object' ? stop.city._id : stop.city}
                    onChange={(e) => handleStopChange(index, 'city', e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500"
                  >
                    {allCities.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}, {c.country} ({c.costIndex} Cost)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                    Stay Date Range
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="date"
                      value={stop.startDate ? new Date(stop.startDate).toISOString().split('T')[0] : ''}
                      onChange={(e) => handleStopChange(index, 'startDate', e.target.value)}
                      className="w-full px-2 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs focus:outline-none"
                    />
                    <span className="text-slate-500 text-xs">to</span>
                    <input
                      type="date"
                      value={stop.endDate ? new Date(stop.endDate).toISOString().split('T')[0] : ''}
                      onChange={(e) => handleStopChange(index, 'endDate', e.target.value)}
                      className="w-full px-2 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                    Section Budget ($)
                  </label>
                  <input
                    type="number"
                    value={stop.budget || 0}
                    onChange={(e) => handleStopChange(index, 'budget', Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-emerald-400 font-semibold text-xs focus:outline-none"
                  />
                </div>
              </div>

              {/* Activities in this Stop */}
              <div className="space-y-3 pt-4 border-t border-slate-800/80">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-indigo-400" />
                    <span>Activities & Time Schedule</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => handleAddActivity(index)}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center space-x-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Activity</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {stop.activities && stop.activities.length > 0 ? (
                    stop.activities.map((act, actIdx) => (
                      <div
                        key={actIdx}
                        className="p-3 bg-slate-900/80 rounded-xl border border-slate-800/80 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center text-xs"
                      >
                        <div className="sm:col-span-4">
                          <input
                            type="text"
                            value={act.name}
                            onChange={(e) => handleActivityChange(index, actIdx, 'name', e.target.value)}
                            placeholder="Activity name"
                            className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white font-medium focus:outline-none"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <input
                            type="text"
                            value={act.time || '10:00 AM'}
                            onChange={(e) => handleActivityChange(index, actIdx, 'time', e.target.value)}
                            placeholder="Time (e.g. 10:00 AM)"
                            className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 focus:outline-none"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <input
                            type="number"
                            value={act.cost || 0}
                            onChange={(e) => handleActivityChange(index, actIdx, 'cost', Number(e.target.value))}
                            placeholder="Cost ($)"
                            className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-emerald-400 font-semibold focus:outline-none"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <input
                            type="text"
                            value={act.notes || ''}
                            onChange={(e) => handleActivityChange(index, actIdx, 'notes', e.target.value)}
                            placeholder="Notes / Tips"
                            className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-400 focus:outline-none"
                          />
                        </div>
                        <div className="sm:col-span-1 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveActivity(index, actIdx)}
                            className="p-1 text-slate-500 hover:text-rose-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500 italic py-2">No activities added yet for this stop.</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Another Section Button */}
      <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <button
          type="button"
          onClick={handleAddStopSection}
          className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-indigo-400 border border-indigo-500/30 font-bold text-sm flex items-center justify-center space-x-2 transition-colors shadow-lg"
        >
          <PlusCircle className="w-5 h-5 text-indigo-400" />
          <span>Add Another Section</span>
        </button>

        <button
          type="button"
          onClick={handleSaveItinerary}
          disabled={saving}
          className="w-full sm:w-auto gradient-button text-white px-8 py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center space-x-2 shadow-xl shadow-indigo-600/30"
        >
          {saving ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              <CheckCircle className="w-5 h-5" />
              <span>Complete & View Budget</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default ItineraryBuilder;

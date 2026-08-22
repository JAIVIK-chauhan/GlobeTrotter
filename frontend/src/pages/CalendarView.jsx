import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  MapPin,
  Clock,
  Compass,
} from 'lucide-react';

const CalendarView = () => {
  const { user } = useContext(AuthContext);

  const [currentDate, setCurrentDate] = useState(new Date(2026, 7, 1)); // Default August 2026
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        setLoading(true);
        const targetUserId = user ? user._id : '6a894a6da1ab3bc204cc6aa8';
        const { data } = await api.get(`/trips/user/${targetUserId}`);
        setTrips(data.all || []);
      } catch (err) {
        console.error('Error fetching calendar trips:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, [user]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Calendar Matrix Generator
  const getDaysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
  const getFirstDayOfWeek = (y, m) => new Date(y, m, 1).getDay();

  const totalDays = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfWeek(year, month);

  // Generate matrix cells
  const calendarCells = [];
  // Empty padding cells for previous month
  for (let i = 0; i < firstDay; i++) {
    calendarCells.push(null);
  }
  // Days of month
  for (let day = 1; day <= totalDays; day++) {
    calendarCells.push(new Date(year, month, day));
  }

  // Helper to check if a trip spans a date
  const getTripsForDate = (dateObj) => {
    if (!dateObj) return [];
    const checkTime = dateObj.getTime();

    return trips.filter((t) => {
      const start = new Date(t.startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(t.endDate);
      end.setHours(23, 59, 59, 999);

      return checkTime >= start.getTime() && checkTime <= end.getTime();
    });
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 space-y-8">
      {/* Header */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold mb-2 border border-indigo-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Screen 11: Interactive Calendar View</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Monthly Travel Calendar</h1>
          <p className="text-sm text-slate-400 mt-1">
            Visual matrix spanning trips across multiple dates (Sunday to Saturday layout).
          </p>
        </div>

        {/* Month Navigation */}
        <div className="flex items-center space-x-4 bg-slate-900/90 p-2 rounded-2xl border border-slate-800">
          <button
            onClick={prevMonth}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition-colors"
            title="Previous Month"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <span className="text-base font-bold text-white min-w-[140px] text-center">
            {monthNames[month]} {year}
          </span>

          <button
            onClick={nextMonth}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition-colors"
            title="Next Month"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Calendar Matrix */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4 shadow-2xl">
        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold uppercase tracking-wider text-indigo-400 pb-3 border-b border-slate-800">
          {daysOfWeek.map((day) => (
            <div key={day} className="py-1">
              {day}
            </div>
          ))}
        </div>

        {/* Date Cells Grid */}
        <div className="grid grid-cols-7 gap-2">
          {calendarCells.map((dateObj, idx) => {
            if (!dateObj) {
              return <div key={idx} className="h-28 rounded-2xl bg-slate-950/40 border border-slate-900/50"></div>;
            }

            const dayTrips = getTripsForDate(dateObj);
            const isToday =
              dateObj.getDate() === new Date().getDate() &&
              dateObj.getMonth() === new Date().getMonth() &&
              dateObj.getFullYear() === new Date().getFullYear();

            return (
              <div
                key={idx}
                className={`h-32 p-2 rounded-2xl border flex flex-col justify-between transition-colors overflow-hidden ${
                  isToday
                    ? 'bg-indigo-950/30 border-indigo-500/50'
                    : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className={isToday ? 'text-indigo-400 font-extrabold' : 'text-slate-400'}>
                    {dateObj.getDate()}
                  </span>
                  {dayTrips.length > 0 && (
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  )}
                </div>

                {/* Trip Blocks inside Date cell */}
                <div className="space-y-1 overflow-y-auto max-h-24">
                  {dayTrips.map((t) => (
                    <Link
                      key={t._id}
                      to={`/itinerary/${t._id}`}
                      className={`block p-1.5 rounded-lg text-[10px] font-bold line-clamp-1 truncate transition-transform hover:scale-105 shadow-sm ${
                        t.status === 'ongoing'
                          ? 'bg-emerald-600 text-white'
                          : t.status === 'upcoming'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-purple-600 text-white'
                      }`}
                      title={`${t.name} (${t.status})`}
                    >
                      {t.name}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CalendarView;

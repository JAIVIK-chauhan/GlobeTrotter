import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Heart, Globe, Shield, Sparkles } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="border-t border-slate-800 bg-slate-950/90 text-slate-400 py-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                <Compass className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-white gradient-text">Globe Trotter</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Empowering personalized, collaborative travel planning. Dream, design, and explore multi-city journeys with intelligent budgeting.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-4 uppercase tracking-wider">Quick Navigation</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-indigo-400 transition-colors">Dashboard</Link></li>
              <li><Link to="/trips" className="hover:text-indigo-400 transition-colors">My Trips</Link></li>
              <li><Link to="/search" className="hover:text-indigo-400 transition-colors">City Search</Link></li>
              <li><Link to="/calendar" className="hover:text-indigo-400 transition-colors">Calendar View</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-4 uppercase tracking-wider">Community & Tools</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/community" className="hover:text-indigo-400 transition-colors">Public Itineraries</Link></li>
              <li><Link to="/admin" className="hover:text-indigo-400 transition-colors">Admin Analytics</Link></li>
              <li><Link to="/create-trip" className="hover:text-indigo-400 transition-colors">Itinerary Builder</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-4 uppercase tracking-wider">Globe Trotter Specs</h4>
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="flex items-center space-x-2 text-xs text-indigo-400 font-medium">
                <Sparkles className="w-4 h-4" />
                <span>MERN Full-Stack System</span>
              </div>
              <p className="text-xs text-slate-500">
                MongoDB Mongoose, Express.js API, React.js with Vite, Tailwind CSS & Recharts.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Globe Trotter. All rights reserved.</p>
          <div className="flex items-center space-x-1 mt-4 md:mt-0">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>for global travelers worldwide.</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

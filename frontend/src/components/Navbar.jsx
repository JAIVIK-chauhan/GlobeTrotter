import React, { useContext, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import {
  Compass,
  MapPin,
  Calendar,
  Users,
  BarChart3,
  PlusCircle,
  LogOut,
  Sparkles,
  Menu,
  X,
  Layers,
  ShieldCheck,
  Home,
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isAdmin = user && user.role === 'admin';

  // Navigation Links based on Auth state
  const guestNavLinks = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Explore Cities', path: '/search', icon: MapPin },
    { name: 'Community', path: '/community', icon: Users },
  ];

  const userNavLinks = [
    { name: 'Dashboard', path: '/', icon: Compass },
    { name: 'My Trips', path: '/trips', icon: Layers },
    { name: 'Explore Cities', path: '/search', icon: MapPin },
    { name: 'Calendar', path: '/calendar', icon: Calendar },
    { name: 'Community', path: '/community', icon: Users },
  ];

  if (isAdmin) {
    userNavLinks.push({ name: 'Admin Analytics', path: '/admin', icon: BarChart3, admin: true });
  }

  const activeNavLinks = user ? userNavLinks : guestNavLinks;

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 glass-panel border-b border-slate-800 backdrop-blur-md bg-slate-950/85">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-sky-400 p-0.5 shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Compass className="w-5 h-5 text-indigo-400 group-hover:rotate-45 transition-transform duration-300" />
              </div>
            </div>
            <div>
              <span className="text-xl font-bold gradient-text tracking-wide">Globe Trotter</span>
              <span className="hidden sm:inline-block ml-2 text-[10px] uppercase font-semibold tracking-widest px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                PRO
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-1">
            {activeNavLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                    active
                      ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-indigo-400' : 'text-slate-400'}`} />
                  <span>{link.name}</span>
                  {link.admin && (
                    <span className="px-1.5 py-0.5 text-[9px] bg-purple-500/20 text-purple-300 rounded font-bold uppercase tracking-wider">
                      Admin
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right Action CTA & Profile */}
          <div className="hidden md:flex items-center space-x-4">
            {user && (
              <Link
                to="/create-trip"
                className="gradient-button text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center space-x-2 shadow-md shadow-indigo-600/20 hover:scale-[1.02] active:scale-[0.98]"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Plan a Trip</span>
              </Link>
            )}

            {user ? (
              <div className="flex items-center space-x-3 pl-2 border-l border-slate-800">
                <Link
                  to="/profile"
                  className="flex items-center space-x-2 p-1 rounded-full hover:bg-slate-800/60 transition-colors"
                >
                  <img
                    src={user.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80'}
                    alt={user.firstName}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-500/40"
                  />
                  <div className="hidden lg:flex flex-col text-left">
                    <span className="text-xs font-semibold text-slate-200 leading-tight">
                      {user.firstName}
                    </span>
                    <span className="text-[10px] text-indigo-400 uppercase font-bold tracking-wider">
                      {user.role}
                    </span>
                  </div>
                </Link>
                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="text-slate-300 hover:text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="gradient-button text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-md shadow-indigo-600/20"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu toggle */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800 px-4 pt-2 pb-4 space-y-2">
          {activeNavLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-base font-medium ${
                  isActive(link.path)
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-5 h-5 text-indigo-400" />
                <span>{link.name}</span>
                {link.admin && (
                  <span className="ml-auto px-2 py-0.5 text-[10px] bg-purple-500/20 text-purple-300 rounded font-bold">
                    Admin
                  </span>
                )}
              </Link>
            );
          })}
          <div className="pt-3 border-t border-slate-800 flex flex-col space-y-2">
            {user && (
              <Link
                to="/create-trip"
                onClick={() => setMobileMenuOpen(false)}
                className="gradient-button text-white w-full py-2.5 rounded-lg font-semibold flex items-center justify-center space-x-2"
              >
                <PlusCircle className="w-5 h-5" />
                <span>Plan a Trip</span>
              </Link>
            )}

            {user ? (
              <div className="flex items-center justify-between pt-2">
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-2 text-slate-200 font-medium text-sm"
                >
                  <img
                    src={user.profileImage}
                    alt={user.firstName}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <span>{user.firstName} ({user.role})</span>
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="text-rose-400 hover:text-rose-300 font-medium text-sm"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2 bg-slate-800 rounded-lg text-sm text-slate-200"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2 gradient-button rounded-lg text-sm text-white font-medium"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;

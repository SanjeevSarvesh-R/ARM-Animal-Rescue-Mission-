import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { ROLES } from '../../constants';
import {
  HeartHandshake,
  AlertOctagon,
  Map,
  FileText,
  Heart,
  LayoutDashboard,
  ShieldCheck,
  Bell,
  User,
  LogOut,
  Menu,
  X,
  Compass,
  CheckCircle2,
  Users,
  Activity,
  Sparkles,
} from 'lucide-react';
import { timeAgo } from '../../utils/formatters';

export default function Navbar() {
  const { currentUser, role, isVerified, logout, isAuthenticated } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => location.pathname === path;

  // Role Navigation Links based strictly on authenticated role
  const getNavLinks = () => {
    if (!isAuthenticated) {
      return [
        { name: 'Home', path: '/', icon: Compass },
        { name: 'First-Aid AI', path: '/first-aid', icon: Sparkles },
        { name: 'Rescue Map', path: '/map', icon: Map },
        { name: 'Adoption & Shelter', path: '/adoption', icon: Heart },
      ];
    }

    switch (role) {
      case ROLES.VOLUNTEER:
        return [
          { name: 'Rescue Radar', path: '/volunteer/dashboard', icon: LayoutDashboard },
          { name: 'First-Aid AI', path: '/first-aid', icon: Sparkles },
          { name: 'Rescue Map', path: '/map', icon: Map },
          { name: 'Adoption & Shelter', path: '/adoption', icon: Heart },
        ];
      case ROLES.VET:
      case ROLES.NGO:
        return [
          { name: 'Clinic Dashboard', path: '/ngo/dashboard', icon: LayoutDashboard },
          { name: 'First-Aid AI', path: '/first-aid', icon: Sparkles },
          { name: 'Rescue Map', path: '/map', icon: Map },
          { name: 'Adoption & Shelter', path: '/adoption', icon: Heart },
        ];
      case ROLES.ADMIN:
        return [
          { name: 'Admin Hub', path: '/admin/dashboard', icon: ShieldCheck },
          { name: 'First-Aid AI', path: '/first-aid', icon: Sparkles },
          { name: 'Rescue Map', path: '/map', icon: Map },
          { name: 'Adoption & Shelter', path: '/adoption', icon: Heart },
        ];
      case ROLES.CITIZEN:
      default:
        return [
          { name: 'Home', path: '/', icon: Compass },
          { name: 'First-Aid AI', path: '/first-aid', icon: Sparkles },
          { name: 'Rescue Map', path: '/map', icon: Map },
          { name: 'My Reports', path: '/my-reports', icon: FileText },
          { name: 'Adoption & Shelter', path: '/adoption', icon: Heart },
        ];
    }
  };

  const navLinks = getNavLinks();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src="/logo.png"
              alt="ARM Logo"
              className="w-10 h-10 rounded-xl object-contain shadow-sm group-hover:scale-105 transition-transform bg-white"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-slate-900 text-lg tracking-tight">ARM</span>
                <span className="text-xs text-brand-700 font-bold bg-brand-50 border border-brand-200 px-1.5 py-0.5 rounded">
                  Mission
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium tracking-wide uppercase">
                Report. Respond. Rescue.
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? 'bg-brand-50 text-brand-700 font-bold shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Action Elements */}
          <div className="flex items-center gap-2.5">
            {/* Primary Action Button: REPORT AN ANIMAL */}
            <Link
              to="/report"
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-emergency-600 hover:bg-emergency-700 text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all active:scale-95"
            >
              <AlertOctagon className="w-4 h-4 animate-bounce" />
              <span>Report Animal</span>
            </Link>

            {isAuthenticated ? (
              <>
                {/* Notification Bell */}
                <div className="relative">
                  <button
                    onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                    className="relative p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                    aria-label="Notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[9px] font-extrabold rounded-full flex items-center justify-center animate-pulse">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Notification Dropdown Drawer */}
                  {notifDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-elevated border border-slate-200 py-2 z-50 animate-in fade-in zoom-in duration-150">
                      <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Bell className="w-4 h-4 text-brand-600" />
                          <span className="font-bold text-sm text-slate-800">Notifications</span>
                          {unreadCount > 0 && (
                            <span className="text-[11px] bg-brand-100 text-brand-700 px-2 py-0.5 rounded-full font-semibold">
                              {unreadCount} new
                            </span>
                          )}
                        </div>
                        {unreadCount > 0 && (
                          <button
                            onClick={markAllAsRead}
                            className="text-xs text-brand-600 hover:text-brand-800 font-medium"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>

                      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                        {notifications.length > 0 ? (
                          notifications.map((notif) => (
                            <div
                              key={notif.id}
                              onClick={() => {
                                markAsRead(notif.id);
                                if (notif.link) {
                                  navigate(notif.link);
                                  setNotifDropdownOpen(false);
                                }
                              }}
                              className={`p-3.5 hover:bg-slate-50 cursor-pointer transition-colors flex items-start gap-3 ${
                                !notif.read ? 'bg-brand-50/40' : ''
                              }`}
                            >
                              <div
                                className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                                  !notif.read ? 'bg-brand-500' : 'bg-transparent'
                                }`}
                              />
                              <div className="flex-1 min-w-0">
                                <div className="font-semibold text-xs text-slate-800">
                                  {notif.title}
                                </div>
                                <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">
                                  {notif.message}
                                </p>
                                <span className="text-[10px] text-slate-400 mt-1 block">
                                  {timeAgo(notif.timestamp)}
                                </span>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="p-6 text-center text-xs text-slate-400">
                            No notifications yet.
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
                  >
                    {currentUser?.profileImage ? (
                      <img
                        src={currentUser.profileImage}
                        alt={currentUser.name}
                        className="w-8 h-8 rounded-full object-cover border border-slate-300"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-xs">
                        {currentUser?.name ? currentUser.name[0].toUpperCase() : 'U'}
                      </div>
                    )}
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-elevated border border-slate-200 py-2 z-50">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <div className="font-bold text-sm text-slate-800 truncate">
                          {currentUser?.name || 'User'}
                        </div>
                        <div className="text-xs text-slate-500 truncate">{currentUser?.email}</div>
                        <div className="flex items-center gap-1.5 mt-1.5">
                          <span className="text-[10px] uppercase font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded">
                            {role}
                          </span>
                          {isVerified ? (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                              ✓ Verified
                            </span>
                          ) : role !== ROLES.CITIZEN ? (
                            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
                              Pending
                            </span>
                          ) : null}
                        </div>
                      </div>

                      <div className="py-1">
                        <Link
                          to="/profile"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <User className="w-4 h-4 text-slate-500" />
                          <span>Account Profile</span>
                        </Link>

                        <button
                          onClick={() => {
                            logout();
                            setUserDropdownOpen(false);
                            navigate('/');
                          }}
                          className="w-full flex items-center gap-2 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          <LogOut className="w-4 h-4 text-rose-500" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-xs font-bold text-slate-700 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-sm transition-colors"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 md:hidden rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2 animate-in slide-in-from-top duration-150">
          <nav className="space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                    isActive(link.path)
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-5 h-5 text-brand-600" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}

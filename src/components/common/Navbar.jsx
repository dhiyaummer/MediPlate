import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Sun, Moon, Activity, LogOut } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';

const Navbar = ({ toggleSidebar }) => {
  const { theme, toggleTheme } = useTheme();
  const { userProfile } = useApp();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  // Prefer live auth user name; fall back to AppContext profile
  const displayName = user?.full_name || userProfile.name;

  // Convert pathname to title
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
        return 'Overview Dashboard';
      case '/planner':
        return 'Diet Plate Constructor';
      case '/checker':
        return 'Food Contraindication Safety';
      case '/recipes':
        return 'Clinical Recipes';
      case '/profile':
        return 'Patient Health Profile';
      default:
        return 'MediPlate Portal';
    }
  };

  return (
    <header className="sticky top-0 z-30 w-full h-20 px-6 flex items-center justify-between navbar-glass-light dark:navbar-glass-dark transition-colors duration-300">
      {/* Left side: Hamburger (mobile) + Page Title */}
      <div className="flex items-center space-x-4">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 lg:hidden hover:bg-rose-100 transition-colors"
          aria-label="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h2 className="font-bold text-lg md:text-xl text-slate-800 dark:text-slate-100 tracking-tight leading-tight">
            {getPageTitle()}
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 hidden md:block">
            Welcome back, <span className="font-semibold text-rose-600 dark:text-rose-450">{displayName}</span>
          </p>
        </div>
      </div>

      {/* Right side: Dynamic warning tags + Theme Toggle */}
      <div className="flex items-center space-x-3.5">
        {/* Medical Guards Pills */}
        <div className="hidden sm:flex items-center space-x-2">
          {userProfile.conditions.map((cond) => {
            const labelMap = {
              hypertension: 'Hypertension Guard',
              diabetes: 'Diabetes Monitor',
              hyperlipidemia: 'Cholesterol Care',
              obesity: 'Fat Restriction',
            };
            return (
              <span
                key={cond}
                className="flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide uppercase bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-450 border border-rose-100 dark:border-rose-900/35"
              >
                <Activity className="w-3 h-3 animate-pulse" />
                <span>{labelMap[cond] || cond}</span>
              </span>
            );
          })}
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl border border-slate-200/50 dark:border-slate-805/40 bg-white/70 dark:bg-[#121824]/50 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-rose-600 dark:text-rose-450 transition-all shadow-sm"
          aria-label="Toggle Light/Dark Theme"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-500 animate-spin-slow" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-600" />
          )}
        </button>

        {/* Logout Button */}
        <button
          id="navbar-logout-btn"
          onClick={handleLogout}
          title="Sign out"
          className="p-2.5 rounded-xl border border-slate-200/50 dark:border-slate-700/40 bg-white/70 dark:bg-[#121824]/50 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-all shadow-sm"
          aria-label="Sign out"
        >
          <LogOut className="w-4 h-4" />
        </button>

        {/* Mini Patient Profile Image/Symbol */}
        <div className="flex items-center space-x-2 border-l border-slate-200 dark:border-slate-800 pl-3.5">
          <div className="relative">
            <div className="w-9 h-9 rounded-xl bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-450 font-bold text-sm flex items-center justify-center border border-rose-200 dark:border-rose-900">
              {displayName.split(' ').map(n => n[0]).join('')}
            </div>
            {userProfile.conditions.length > 0 && (
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-rose-500 border border-white rounded-full"></span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;

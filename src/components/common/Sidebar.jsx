import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  UtensilsCrossed,
  ShieldCheck,
  BookOpen,
  User,
  Heart,
  Menu,
  X,
  FileText,
  Sparkles,
  Store,
  Bell,
  ShoppingBag,
  ShoppingCart
} from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const navLinks = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/planner', label: 'Plate Planner', icon: UtensilsCrossed },
    { path: '/checker', label: 'Food Checker', icon: ShieldCheck },
    { path: '/restaurants', label: 'Restaurants', icon: Store },
    { path: '/checkout', label: 'Checkout', icon: ShoppingCart },
    { path: '/notifications', label: 'Notifications', icon: Bell },
    { path: '/orders', label: 'Orders', icon: ShoppingBag },
    { path: '/recipes', label: 'Recipes', icon: BookOpen },
    { path: '/recommendations', label: 'AI Recommendations', icon: Sparkles },
    { path: '/profile', label: 'My Health Profile', icon: User },
    { path: '/reports', label: 'Medical Reports', icon: FileText },
  ];

  return (
    <>
      {/* Mobile Sidebar overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#000]/40 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col w-64 lg:static lg:translate-x-0 transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          sidebar-glass-light dark:sidebar-glass-dark text-white`}
      >
        {/* Upper Brand / Logo */}
        <div className="flex items-center justify-between h-20 px-6 border-b border-white/10 dark:border-rose-950/40">
          <div className="flex items-center space-x-2">
            <div className="bg-white dark:bg-rose-500/20 p-2 rounded-xl text-rose-600 dark:text-rose-450 shadow-inner">
              <Heart className="w-6 h-6 fill-current animate-pulse-glow" />
            </div>
            <div>
              <h1 className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white to-rose-250 bg-clip-text text-transparent">
                MediPlate <span className="text-white">AI</span>
              </h1>
              <p className="text-[10px] text-rose-200/80 font-medium tracking-widest uppercase">Clinical Diet Guard</p>
            </div>
          </div>
          {/* Mobile Close Button */}
          <button
            onClick={toggleSidebar}
            className="p-1 rounded-lg hover:bg-white/10 lg:hidden text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Mid Navigation Links */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3.5 rounded-xl transition-all duration-200 group gap-3
                   ${isActive 
                     ? 'nav-link-active' 
                     : 'nav-link-inactive'
                   }`
                }
                onClick={() => {
                  if (window.innerWidth < 1024) toggleSidebar();
                }}
              >
                <Icon className="w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-110" />
                <span className="font-medium text-sm tracking-wide">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Lower Banner Info */}
        <div className="p-4 m-4 rounded-2xl bg-white/10 dark:bg-rose-950/20 border border-white/10 dark:border-rose-950/30">
          <h4 className="font-semibold text-xs tracking-wider uppercase text-rose-200 dark:text-rose-450 mb-1">
            Clinical Protection
          </h4>
          <p className="text-[11px] text-rose-100/90 leading-relaxed font-light">
            Portions and safety flags adjust based on food/medication database indexes.
          </p>
          <div className="mt-3 flex items-center space-x-1.5 text-[10px] bg-white/10 dark:bg-rose-500/10 px-2 py-1 rounded-md text-white font-medium w-fit">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-450 animate-ping"></span>
            <span>Database Online</span>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
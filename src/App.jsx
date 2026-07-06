import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/common/Sidebar';
import Navbar from './components/common/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import MealPlanner from './pages/MealPlanner';
import FoodChecker from './pages/FoodChecker';
import Recipes from './pages/Recipes';
import Profile from './pages/Profile';
import MedicalReports from './pages/MedicalReports';
import Recommendations from './pages/Recommendations';
import Restaurants from './pages/Restaurants';
import Notifications from './pages/Notifications';
import Orders from './pages/Orders';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Signup from './pages/Signup';

// ── Layout wrapper for authenticated dashboard pages ──────────────────────────
const DashboardLayout = ({ sidebarOpen, toggleSidebar }) => (
  <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-[#0b0f19] text-slate-800 dark:text-slate-200 transition-colors duration-300">
    {/* Sidebar Panel */}
    <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

    {/* Main Content Area */}
    <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
      {/* Dynamic Glow Circles (Aesthetics) */}
      <div
        className="glow-circle w-96 h-96 bg-rose-500/10 dark:bg-rose-500/5 -top-20 -right-20 rounded-full blur-3xl animate-pulse-glow"
        style={{ animationDuration: '6s' }}
      />
      <div
        className="glow-circle w-80 h-80 bg-rose-300/10 dark:bg-rose-955/5 bottom-10 left-10 rounded-full blur-3xl animate-pulse-glow"
        style={{ animationDuration: '8s' }}
      />

      {/* Global Navigation Header */}
      <Navbar toggleSidebar={toggleSidebar} />

      {/* Scalable Viewport */}
      <main className="flex-1 overflow-y-auto px-4 py-8 md:p-8 z-10">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/planner" element={<MealPlanner />} />
          <Route path="/checker" element={<FoodChecker />} />
          <Route path="/recipes" element={<Recipes />} />
          <Route path="/restaurants" element={<Restaurants />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/reports" element={<MedicalReports />} />
          <Route path="/recommendations" element={<Recommendations />} />
          <Route path="/checkout" element={<Checkout />} />
          {/* Catch-all: redirect unknown paths to dashboard */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  </div>
);

const App = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  return (
    <Routes>
      {/* ── Public auth routes ──────────────────────────────────────────── */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* ── Protected dashboard routes ──────────────────────────────────── */}
      <Route element={<ProtectedRoute />}>
        <Route
          path="/*"
          element={
            <DashboardLayout sidebarOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
          }
        />
      </Route>
    </Routes>
  );
};

export default App;

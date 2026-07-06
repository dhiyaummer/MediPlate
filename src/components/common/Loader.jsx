import React from 'react';

// Single spinner circle
export const Spinner = ({ size = 'md', color = 'primary' }) => {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  const colorClasses = {
    primary: 'border-rose-600/20 border-t-rose-600',
    white: 'border-white/20 border-t-white',
  };

  return (
    <div
      className={`animate-spin rounded-full ${sizeClasses[size]} ${colorClasses[color]} inline-block`}
      role="status"
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
};

// Shimmering skeleton cards for metrics
export const CardSkeleton = () => {
  return (
    <div className="glass-panel p-6 rounded-2xl space-y-4">
      <div className="flex items-center justify-between">
        <div className="w-1/3 h-5 skeleton-shimmer rounded"></div>
        <div className="w-6 h-6 skeleton-shimmer rounded-full"></div>
      </div>
      <div className="h-8 w-2/3 skeleton-shimmer rounded"></div>
      <div className="space-y-2">
        <div className="h-3 w-full skeleton-shimmer rounded"></div>
        <div className="h-3 w-4/5 skeleton-shimmer rounded"></div>
      </div>
    </div>
  );
};

// Custom circular portion generator skeleton for AI Plates
export const PlateSkeleton = () => {
  return (
    <div className="glass-panel p-6 rounded-3xl flex flex-col items-center justify-center space-y-6">
      <div className="w-1/2 h-6 skeleton-shimmer rounded"></div>
      {/* Plate Cricle */}
      <div className="w-64 h-64 rounded-full skeleton-shimmer relative flex items-center justify-center">
        <div className="w-48 h-48 rounded-full bg-white dark:bg-[#121824] shadow-inner flex items-center justify-center">
          <div className="w-12 h-12 rounded-full skeleton-shimmer"></div>
        </div>
      </div>
      <div className="w-full space-y-3">
        <div className="h-4 w-5/6 skeleton-shimmer rounded mx-auto"></div>
        <div className="h-4 w-4/6 skeleton-shimmer rounded mx-auto"></div>
      </div>
    </div>
  );
};

// Global fullscreen backdrop blur spinner
export const FullScreenLoader = ({ text = 'Analyzing clinical parameters...' }) => {
  return (
    <div className="fixed inset-0 bg-[#0b0f19]/40 backdrop-blur-md z-50 flex flex-col items-center justify-center space-y-4">
      <div className="relative flex items-center justify-center">
        {/* Glowing background halo */}
        <div className="absolute w-24 h-24 bg-rose-500/30 rounded-full blur-xl animate-pulse"></div>
        <div className="animate-spin rounded-full w-16 h-16 border-4 border-rose-500/20 border-t-rose-600 z-10"></div>
      </div>
      <h3 className="text-white font-medium text-lg tracking-wide animate-pulse">{text}</h3>
    </div>
  );
};

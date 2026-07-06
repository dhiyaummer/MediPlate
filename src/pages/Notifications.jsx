import React, { useState, useEffect } from 'react';
import { Bell, CheckCircle, AlertTriangle, Droplet, ShoppingBag, FileText, Sparkles, X, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';

const Notifications = () => {
  const { userProfile } = useApp();
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all');

  // Generate mock notifications based on user profile
  useEffect(() => {
    const mockNotifications = [
      {
        id: '1',
        type: 'report',
        title: 'Report Analysis Completed',
        message: 'Your latest medical report has been analyzed. New recommendations are available.',
        time: '2 hours ago',
        read: false,
        icon: FileText,
        color: 'text-rose-500',
      },
      {
        id: '2',
        type: 'recommendation',
        title: 'New Recommendations Available',
        message: 'AI has generated personalized meal suggestions based on your health profile.',
        time: '2 hours ago',
        read: false,
        icon: Sparkles,
        color: 'text-amber-500',
      },
      {
        id: '3',
        type: 'water',
        title: 'Drink Water Reminder',
        message: 'Stay hydrated! You\'ve only had 4 out of 8 glasses today.',
        time: '30 minutes ago',
        read: true,
        icon: Droplet,
        color: 'text-blue-500',
      },
      {
        id: '4',
        type: 'order',
        title: 'Order Delivered',
        message: 'Your order from NutriBite Wellness Kitchen has been delivered.',
        time: '1 day ago',
        read: true,
        icon: ShoppingBag,
        color: 'text-emerald-500',
      },
      {
        id: '5',
        type: 'warning',
        title: 'Avoid High Sugar Meals',
        message: 'Based on your diabetes condition, consider avoiding sugary foods today.',
        time: '2 days ago',
        read: true,
        icon: AlertTriangle,
        color: 'text-rose-500',
      },
    ];
    setNotifications(mockNotifications);
  }, [userProfile]);

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'all') return true;
    return n.type === filter;
  });

  const markAsRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 px-1">
      {/* Header */}
      <div className="glass-panel p-6 rounded-3xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-lg sm:text-xl">
              Notification Center
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Stay updated with your health insights and reminders
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-sm"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Notifications</option>
              <option value="report">Reports</option>
              <option value="recommendation">Recommendations</option>
              <option value="water">Reminders</option>
              <option value="order">Orders</option>
              <option value="warning">Warnings</option>
            </select>
            {notifications.length > 0 && (
              <button
                onClick={clearAll}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/30 text-xs font-semibold transition-colors"
              >
                Clear All
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Notifications List */}
      {filteredNotifications.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center">
          <Bell className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
          <h4 className="font-semibold text-slate-700 dark:text-slate-300 mb-1">No notifications</h4>
          <p className="text-xs text-slate-400">You're all caught up! Check back later for updates.</p>
        </div>
      ) : (
        <div className="glass-panel p-6 rounded-3xl">
          <div className="space-y-3">
            {filteredNotifications.map((notification) => {
              const Icon = notification.icon;
              return (
                <div
                  key={notification.id}
                  className={`p-4 rounded-2xl border transition-all flex items-start gap-3
                    ${notification.read 
                      ? 'bg-slate-50/30 dark:bg-slate-900/20 border-slate-200/30 dark:border-slate-800/30' 
                      : 'bg-white dark:bg-slate-900/50 border-slate-200 dark:border-slate-800'
                    }`}
                >
                  <div className={`p-2 rounded-xl bg-slate-100/50 dark:bg-slate-800/50 ${notification.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                        {notification.title}
                      </h4>
                      <button
                        onClick={() => markAsRead(notification.id)}
                        className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {notification.message}
                    </p>
                    <div className="flex items-center gap-1 mt-2 text-[10px] text-slate-400">
                      <Clock className="w-3 h-3" />
                      {notification.time}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Notifications;
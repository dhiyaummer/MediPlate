import React, { useState, useEffect } from 'react';
import { ShoppingBag, Clock, CheckCircle, AlertCircle, Search, Filter, Calendar, TrendingUp, TrendingDown, MapPin } from 'lucide-react';
import { getOrders, getOrderTracking } from '../api/orders';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getOrders();
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to fetch orders.');
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.restaurant_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         order.items?.some(item => item.food_name?.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (activeFilter === 'all') return matchesSearch;
    if (activeFilter === 'healthy') return matchesSearch && order.overall_order_score === 'Healthy';
    if (activeFilter === 'risky') return matchesSearch && order.overall_order_score !== 'Healthy';
    
    return matchesSearch;
  });

  const getRiskBadgeColor = (status) => {
    if (status === 'Healthy') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400';
    if (status === 'Moderate Risk') return 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400';
    return 'bg-rose-100 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400';
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto px-1">
        <div className="glass-panel p-6 rounded-3xl">
          <div className="h-8 w-48 skeleton-shimmer rounded mb-2"></div>
          <div className="h-4 w-64 skeleton-shimmer rounded"></div>
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 w-full skeleton-shimmer rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto px-1">
        <div className="glass-panel p-8 rounded-3xl">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-rose-100 dark:bg-rose-950/30">
              <AlertCircle className="w-6 h-6 text-rose-500" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">
                Unable to Load Orders
              </h3>
              <p className="text-slate-500 dark:text-slate-400">{error}</p>
              <button
                onClick={fetchOrders}
                className="mt-4 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-1">
      {/* Header */}
      <div className="glass-panel p-6 rounded-3xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-lg sm:text-xl">
              Order History
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Track your past orders and health analytics
            </p>
          </div>
          
          {/* Search */}
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-slate-450 dark:text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search orders..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 focus:ring-1 focus:ring-rose-500 focus:border-rose-500 transition-all text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mt-4">
          {['all', 'healthy', 'risky'].map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all
                ${activeFilter === filter
                  ? 'bg-rose-600 text-white'
                  : 'border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/30'
                }`}
            >
              {filter === 'all' && 'All Orders'}
              {filter === 'healthy' && 'Healthy Orders'}
              {filter === 'risky' && 'Risky Orders'}
            </button>
          ))}
        </div>
      </div>

      {/* Order Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel p-4 rounded-2xl">
          <div className="flex items-center gap-2 mb-2">
            <ShoppingBag className="w-5 h-5 text-rose-500" />
            <span className="text-xs font-semibold text-slate-500">Total Orders</span>
          </div>
          <p className="text-2xl font-extrabold text-slate-800 dark:text-slate-200">{orders.length}</p>
        </div>
        <div className="glass-panel p-4 rounded-2xl">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-5 h-5 text-emerald-500" />
            <span className="text-xs font-semibold text-slate-500">Healthy Orders</span>
          </div>
          <p className="text-2xl font-extrabold text-slate-800 dark:text-slate-200">
            {orders.filter(o => o.overall_order_score === 'Healthy').length}
          </p>
        </div>
        <div className="glass-panel p-4 rounded-2xl">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-5 h-5 text-rose-500" />
            <span className="text-xs font-semibold text-slate-500">Risky Orders</span>
          </div>
          <p className="text-2xl font-extrabold text-slate-800 dark:text-slate-200">
            {orders.filter(o => o.overall_order_score !== 'Healthy').length}
          </p>
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center">
          <ShoppingBag className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
          <h4 className="font-semibold text-slate-700 dark:text-slate-300 mb-1">No orders found</h4>
          <p className="text-xs text-slate-400">
            {searchQuery ? 'Try a different search term' : 'Place your first order from the Restaurants page'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div key={order.id} className="glass-panel p-5 rounded-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-200">{order.restaurant_name}</h4>
                  <p className="text-xs text-slate-500 mt-1">
                    {order.items?.map(i => i.food_name).join(', ') || 'No items'}
                  </p>
<div className="flex items-center gap-2 mt-2 text-[10px] text-slate-400">
                    <Calendar className="w-3 h-3" />
                    {new Date(order.ordered_at).toLocaleDateString()}
                  </div>
                </div>
                <span className={`px-3 py-1 text-xs font-bold rounded-full ${getRiskBadgeColor(order.overall_order_score)}`}>
                  {order.overall_order_score}
                </span>
              </div>
              
              {order.warnings?.length > 0 && (
                <div className="mt-4 p-3 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/30 dark:border-rose-900/30">
                  <p className="text-xs font-semibold text-rose-700 dark:text-rose-400 mb-1">Warnings:</p>
                  <ul className="text-xs text-slate-500 space-y-1">
                    {order.warnings.map((w, idx) => (
                      <li key={idx}>• {w.food}: {w.reason}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
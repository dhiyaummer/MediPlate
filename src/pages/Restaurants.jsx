import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getFoods, evaluateFood } from '../api/foods';
import { Loader2, AlertCircle, ArrowRight, ShieldCheck, ShieldAlert, Info, Search, Filter, Heart, UtensilsCrossed } from 'lucide-react';

const Restaurants = () => {
  const navigate = useNavigate();
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [foodEvaluations, setFoodEvaluations] = useState({});
  const [showWarningDialog, setShowWarningDialog] = useState(null);

  useEffect(() => {
    fetchFoods();
  }, []);

  const fetchFoods = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getFoods({ page: 1, page_size: 100 });
      setFoods(data.foods);
      // Evaluate each food item
      evaluateAllFoods(data.foods);
    } catch (err) {
      if (err.response?.status === 401) {
        setError('Please log in to view restaurant menu.');
      } else {
        setError(err.response?.data?.detail || err.message || 'Failed to fetch menu.');
      }
    } finally {
      setLoading(false);
    }
  };

  const evaluateAllFoods = async (foodList) => {
    const evaluations = {};
    for (const food of foodList) {
      try {
        const evalData = await evaluateFood(food.id);
        evaluations[food.id] = evalData;
      } catch (err) {
        // If evaluation fails, default to neutral
        evaluations[food.id] = {
          status: 'Neutral',
          risk_level: 'Low',
          reason: 'No evaluation available.',
          healthy_alternatives: [],
        };
      }
    }
    setFoodEvaluations(evaluations);
  };

  const getRiskBadgeColor = (status) => {
    const colors = {
      'Recommended': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400',
      'Neutral': 'bg-slate-100 text-slate-700 dark:bg-slate-800/50 dark:text-slate-300',
      'Risky': 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400',
      'Very Risky': 'bg-rose-100 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400',
    };
    return colors[status] || colors['Neutral'];
  };

  const getRiskIcon = (status) => {
    const icons = {
      'Recommended': Heart,
      'Neutral': Info,
      'Risky': ShieldAlert,
      'Very Risky': ShieldAlert,
    };
    return icons[status] || Info;
  };

  const filteredFoods = foods.filter(food => {
    const matchesSearch = food.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         food.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeFilter === 'all') return matchesSearch;
    if (activeFilter === 'recommended') {
      const evaluation = foodEvaluations[food.id];
      return matchesSearch && eval?.status === 'Recommended';
    }
    if (activeFilter === 'safe') {
      const evaluation = foodEvaluations[food.id];
      return matchesSearch && (eval?.status === 'Recommended' || eval?.status === 'Neutral');
    }
    if (activeFilter === 'healthy') {
      return matchesSearch && food.category.toLowerCase() === 'vegetable';
    }
    
    return matchesSearch;
  });

  const handleOrderClick = (food) => {
    const evaluation = foodEvaluations[food.id];
    if (evaluation?.status === 'Very Risky' || evaluation?.status === 'Risky') {
      setShowWarningDialog({ food, evaluation});
    } else {
      // Proceed with order
      navigate(`/checkout?food=${food.id}`);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto px-1">
        <div className="glass-panel p-6 rounded-3xl">
          <div className="h-8 w-64 skeleton-shimmer rounded mb-2"></div>
          <div className="h-4 w-96 skeleton-shimmer rounded"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="glass-panel p-5 rounded-2xl h-48">
              <div className="h-5 w-3/4 skeleton-shimmer rounded mb-3"></div>
              <div className="h-4 w-1/2 skeleton-shimmer rounded mb-2"></div>
              <div className="h-3 w-1/4 skeleton-shimmer rounded"></div>
            </div>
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
                Unable to Load Menu
              </h3>
              <p className="text-slate-500 dark:text-slate-400">{error}</p>
              <button
                onClick={fetchFoods}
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
          <div className="space-y-1">
            <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-lg sm:text-xl tracking-tight">
              NutriBite Wellness Kitchen
            </h3>
            <p className="text-xs text-slate-400">
              Health-certified restaurant with AI-powered food safety analysis
            </p>
          </div>
          
          {/* Search */}
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-slate-450 dark:text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search menu..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 focus:ring-1 focus:ring-rose-500 focus:border-rose-500 transition-all text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mt-4">
          {['all', 'recommended', 'safe', 'healthy'].map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all
                ${activeFilter === filter
                  ? 'bg-rose-600 text-white'
                  : 'border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/30'
                }`}
            >
              {filter === 'all' && 'All Items'}
              {filter === 'recommended' && 'Recommended'}
              {filter === 'safe' && 'Safe Foods'}
              {filter === 'healthy' && 'Healthy Options'}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Sections */}
      <div className="space-y-8">
        {/* Recommended For You Section */}
        <div>
          <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
            <Heart className="w-5 h-5 text-emerald-500" />
            Recommended For You
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredFoods
              .filter(food => foodEvaluations[food.id]?.status === 'Recommended')
              .map((food) => {
                const evaluation = foodEvaluations[food.id];
                return (
                  <div key={food.id} className="glass-panel p-5 rounded-2xl hover:shadow-lg transition-all">
                    <div className="flex justify-between items-start mb-3">
                      <h5 className="font-bold text-slate-800 dark:text-slate-200">{food.name}</h5>
                      <span className={`px-2 py-1 text-[10px] font-bold rounded-full ${getRiskBadgeColor(eval?.status)}`}>
                        {eval?.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mb-2">{food.category}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">{eval?.reason}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-bold text-rose-600 dark:text-rose-400">
                        ₹{food.price || 150}
                      </span>
                      <button
                        onClick={() => handleOrderClick(food)}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors"
                      >
                        Order
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* All Menu Items */}
        <div>
          <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
            <UtensilsCrossed className="w-5 h-5 text-rose-500" />
            Full Menu
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredFoods.map((food) => {
              const evaluation = foodEvaluations[food.id];
              const Icon = getRiskIcon(eval?.status);
              
              return (
                <div key={food.id} className="glass-panel p-5 rounded-2xl hover:shadow-lg transition-all">
                  <div className="flex justify-between items-start mb-3">
                    <h5 className="font-bold text-slate-800 dark:text-slate-200">{food.name}</h5>
                    <span className={`px-2 py-1 text-[10px] font-bold rounded-full flex items-center gap-1 ${getRiskBadgeColor(eval?.status)}`}>
                      <Icon className="w-3 h-3" />
                      {eval?.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-2">{food.category}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mb-3 line-clamp-2">{eval?.reason}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-rose-600 dark:text-rose-400">
                      ₹{food.price || 150}
                    </span>
                    <button
                      onClick={() => handleOrderClick(food)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors
                        ${eval?.status === 'Very Risky' || eval?.status === 'Risky'
                          ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                          : 'bg-rose-600 hover:bg-rose-700 text-white'
                        }`}
                    >
                      {eval?.status === 'Very Risky' || eval?.status === 'Risky' ? 'Warning' : 'Order'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Warning Dialog */}
      {showWarningDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#000]/40 backdrop-blur-sm animate-fade-in">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-950/30">
                <AlertCircle className="w-6 h-6 text-rose-500" />
              </div>
              <h3 className="font-bold text-slate-800 dark:text-slate-100">
                Health Warning
              </h3>
            </div>
            
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-2">
                <strong>{showWarningDialog.food.name}</strong> is not recommended for your condition.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                {showWarningDialog.evaluation.reason}
              </p>
              
              {showWarningDialog.evaluation.healthy_alternatives.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Recommended alternatives:
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {showWarningDialog.evaluation.healthy_alternatives.map((alt, idx) => (
                      <span key={idx} className="px-2 py-1 text-[10px] rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                        {alt}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={() => setShowWarningDialog(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/30 font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  navigate(`/checkout?food=${showWarningDialog.food.id}`);
                  setShowWarningDialog(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold transition-colors"
              >
                Proceed Anyway
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Restaurants;
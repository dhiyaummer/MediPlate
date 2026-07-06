import React, { useState } from 'react';
import { Search, ShieldAlert, ShieldCheck, HelpCircle, History, Info, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { medicalServices } from '../services/api';
import { Spinner } from '../components/common/Loader';

const FoodChecker = () => {
  const { userProfile, searchHistory, addSearchHistory } = useApp();
  const [foodQuery, setFoodQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSearch = async (e, customFood = null) => {
    if (e) e.preventDefault();
    const targetFood = customFood || foodQuery;
    if (!targetFood.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const data = await medicalServices.checkFoodItem(targetFood, userProfile.conditions);
      setResult(data);
      // Save result to Context history
      addSearchHistory(data.food, data.safetyStatus, data.description);
    } catch (err) {
      setError(err.message || 'An error occurred during screening.');
    } finally {
      setLoading(false);
    }
  };

  const getSafetyColor = (status) => {
    switch (status) {
      case 'Excellent':
      case 'Safe':
        return {
          bg: 'bg-emerald-50 dark:bg-emerald-950/20',
          border: 'border-emerald-200 dark:border-emerald-900/40',
          text: 'text-emerald-800 dark:text-emerald-400',
          icon: ShieldCheck,
        };
      case 'Moderate':
        return {
          bg: 'bg-amber-50 dark:bg-amber-955/20',
          border: 'border-amber-200 dark:border-amber-900/40',
          text: 'text-amber-800 dark:text-amber-400',
          icon: AlertTriangle,
        };
      case 'Warning':
      case 'Caution':
      default:
        return {
          bg: 'bg-rose-50 dark:bg-rose-955/20',
          border: 'border-rose-200 dark:border-rose-900/40',
          text: 'text-rose-800 dark:text-rose-400',
          icon: ShieldAlert,
        };
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto px-1">
      
      {/* Primary Search Area */}
      <div className="col-span-1 lg:col-span-2 space-y-6">
        
        {/* Search input card */}
        <div className="glass-panel p-6 rounded-3xl space-y-4">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-lg">Contraindication Food Checker</h3>
            <p className="text-xs text-slate-400 mt-1">
              Verify if custom ingredients interfere with your active health conditions ({userProfile.conditions.join(', ')}) or prescriptions.
            </p>
          </div>

          <form onSubmit={(e) => handleSearch(e)} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-450 dark:text-slate-500 absolute left-4 top-3.5" />
              <input
                type="text"
                required
                placeholder="Search food item (e.g. Grapefruit, Spinach, Bacon, Salt, Salmon)"
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 focus:ring-1 focus:ring-rose-500 focus:border-rose-500 transition-all text-sm"
                value={foodQuery}
                onChange={(e) => setFoodQuery(e.target.value)}
              />
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-3 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-800/80 text-white rounded-xl font-bold shadow-md shadow-rose-600/10 transition-colors flex items-center justify-center min-w-[90px]"
            >
              {loading ? <Spinner size="sm" color="white" /> : 'Check'}
            </button>
          </form>

          {/* Quick Search Tag Triggers */}
          <div className="flex flex-wrap gap-2 pt-1.5 items-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Common examples:</span>
            {['Grapefruit', 'Salmon', 'Spinach', 'Bacon', 'Salt'].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setFoodQuery(sample);
                  handleSearch(null, sample);
                }}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 text-xs text-slate-500 hover:border-rose-500/30 dark:hover:border-rose-500/20 hover:text-rose-750 dark:hover:text-rose-400 bg-white/30 dark:bg-[#121824]/30 transition-all"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>

        {/* Results layout */}
        {loading && (
          <div className="glass-panel p-12 rounded-3xl flex flex-col items-center justify-center text-center space-y-4">
            <div className="relative flex items-center justify-center">
              <div className="absolute w-12 h-12 bg-rose-550/20 rounded-full blur animate-ping"></div>
              <Spinner size="md" />
            </div>
            <p className="text-xs text-slate-500 animate-pulse">Running molecular database verification and contraindication indexes...</p>
          </div>
        )}

        {result && (() => {
          const style = getSafetyColor(result.safetyStatus);
          const Icon = style.icon;
          return (
            <div className={`border p-6 rounded-3xl space-y-4 transition-all duration-300 ${style.bg} ${style.border}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-2xl bg-white dark:bg-[#121824] border ${style.border} ${style.text}`}>
                    <Icon className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-[#111] dark:text-[#fff] text-lg uppercase tracking-tight">{result.food}</h3>
                    <p className="text-[10px] uppercase font-bold tracking-widest opacity-80 mt-0.5">Safety Rating: <b className="underline">{result.safetyStatus}</b></p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/70 dark:bg-[#121824]/50 border border-white/60 dark:border-slate-800/40 text-xs leading-relaxed text-slate-700 dark:text-slate-250">
                <p className="font-medium text-slate-800 dark:text-white mb-1.5 flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-rose-500 flex-shrink-0" /> Analytical Assessment:
                </p>
                {result.description}
              </div>

              {/* Extra food parameters */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-white/40 dark:bg-slate-900/10 border border-white/30 dark:border-slate-850 rounded-xl text-center">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Sodium Level</div>
                  <div className="font-bold text-sm text-slate-700 dark:text-slate-200 mt-0.5 capitalize">{result.sodium}</div>
                </div>
                <div className="p-3 bg-white/40 dark:bg-slate-900/10 border border-white/30 dark:border-slate-850 rounded-xl text-center">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Sugar Density</div>
                  <div className="font-bold text-sm text-slate-700 dark:text-slate-200 mt-0.5 capitalize">{result.sugar}</div>
                </div>
              </div>
            </div>
          );
        })()}

        {error && (
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs">
            {error}
          </div>
        )}
      </div>

      {/* Sidebar Search History Column */}
      <div className="glass-panel p-6 rounded-3xl h-fit">
        <div className="flex items-center gap-2 pb-4 border-b border-slate-105 dark:border-slate-800 mb-4 text-slate-800 dark:text-slate-205">
          <History className="w-5 h-5 text-rose-500" />
          <h3 className="font-bold">Recent Inquiries</h3>
        </div>

        {searchHistory.length === 0 ? (
          <div className="py-8 flex flex-col items-center justify-center text-center text-slate-350">
            <HelpCircle className="w-8 h-8 mb-2" />
            <p className="text-xs">No research history found.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {searchHistory.map((item) => {
              const statusStyle = getSafetyColor(item.result);
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setFoodQuery(item.food);
                    handleSearch(null, item.food);
                  }}
                  className="w-full text-left p-3.5 rounded-2xl bg-slate-50/50 dark:bg-slate-905/30 border border-slate-200/40 dark:border-slate-805/40 hover:border-rose-550/30 dark:hover:border-rose-550/20 transition-all flex flex-col justify-between items-start gap-1"
                >
                  <div className="flex justify-between items-center w-full">
                    <span className="font-semibold text-xs text-slate-700 dark:text-slate-250 capitalize">{item.food}</span>
                    <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-md ${statusStyle.bg} ${statusStyle.text} border ${statusStyle.border}`}>
                      {item.result}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 line-clamp-2 mt-0.5">
                    {item.warning}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};

export default FoodChecker;

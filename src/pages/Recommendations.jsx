import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRecommendations } from '../api/foods';
import { Loader2, AlertCircle, ArrowRight, Salad, Coffee, UtensilsCrossed, Cookie, GlassWater, ShieldAlert, CheckCircle, Info, Apple, Beef, Wheat, Droplet, HeartPulse, FileText } from 'lucide-react';

const Recommendations = () => {
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getRecommendations();
      setRecommendations(data);
    } catch (err) {
      if (err.response?.status === 401) {
        setError('Please log in to view personalized recommendations.');
      } else if (err.response?.status === 404) {
        setError('No recommendations available. Please upload a medical report first.');
      } else {
        setError(err.response?.data?.detail || err.message || 'Failed to fetch recommendations.');
      }
    } finally {
      setLoading(false);
    }
  };

  const getRiskBadgeColor = (riskLevel) => {
    const colors = {
      'Healthy': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400',
      'Moderate Risk': 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400',
      'High Risk': 'bg-rose-100 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400',
    };
    return colors[riskLevel] || colors['Healthy'];
  };

  const getMealIcon = (mealType) => {
    const icons = {
      'Breakfast': Coffee,
      'Lunch': UtensilsCrossed,
      'Dinner': Salad,
      'Snacks': Cookie,
    };
    return icons[mealType] || Salad;
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto px-1">
        {/* Header Skeleton */}
        <div className="glass-panel p-6 rounded-3xl">
          <div className="h-8 w-64 skeleton-shimmer rounded mb-2"></div>
          <div className="h-4 w-96 skeleton-shimmer rounded"></div>
        </div>

        {/* Content Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="glass-panel p-6 rounded-3xl">
                <div className="h-6 w-32 skeleton-shimmer rounded mb-4"></div>
                <div className="space-y-3">
                  <div className="h-16 w-full skeleton-shimmer rounded-xl"></div>
                  <div className="h-16 w-full skeleton-shimmer rounded-xl"></div>
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-4">
            <div className="glass-panel p-6 rounded-3xl">
              <div className="h-6 w-48 skeleton-shimmer rounded mb-4"></div>
              <div className="h-24 w-full skeleton-shimmer rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // No report found state
  if (!recommendations || recommendations.based_on === 'No medical report') {
    return (
      <div className="space-y-8 max-w-3xl mx-auto px-1">
        <div className="glass-panel p-12 rounded-3xl text-center">
          <div className="w-20 h-20 bg-rose-100 dark:bg-rose-950/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <FileText className="w-10 h-10 text-rose-500" />
          </div>
          <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-3">
            No Analyzed Medical Report Found
          </h3>
          <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-md mx-auto">
            Upload a medical report to receive personalized recommendations based on your health conditions.
          </p>
          <button
            onClick={() => navigate('/reports')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold transition-all shadow-lg shadow-rose-600/20"
          >
            <ArrowRight className="w-4 h-4" />
            Upload Report
          </button>
        </div>
      </div>
    );
  }

  // Error state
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
                Unable to Load Recommendations
              </h3>
              <p className="text-slate-500 dark:text-slate-400">{error}</p>
              <button
                onClick={fetchRecommendations}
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
      <div className="glass-panel p-6 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-lg sm:text-xl tracking-tight">
            Personalized AI Meal Recommendations
          </h3>
          <p className="text-xs text-slate-400 font-medium">
            Based on your latest medical report analysis
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500">Risk Level:</span>
          <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${getRiskBadgeColor(recommendations.risk_level)}`}>
            {recommendations.risk_level}
          </span>
        </div>
      </div>

      {/* Health Message */}
      <div className="glass-panel p-5 rounded-2xl border border-rose-200/50 dark:border-rose-950/30">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-rose-100 dark:bg-rose-950/30 mt-0.5">
            <HeartPulse className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">
            {recommendations.health_message}
          </p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Meal Plans Column */}
        <div className="lg:col-span-2 space-y-4">
          {recommendations.meals.map((meal, idx) => {
            const MealIcon = getMealIcon(meal.meal_type);
            return (
              <div key={idx} className="glass-panel p-6 rounded-2xl">
                <div className="flex items-center gap-2 mb-4">
                  <div className="p-2 rounded-lg bg-rose-100 dark:bg-rose-950/30">
                    <MealIcon className="w-5 h-5 text-rose-500" />
                  </div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-100">
                    {meal.meal_type}
                  </h4>
                </div>
                <div className="space-y-3">
                  {meal.items.map((item, itemIdx) => (
                    <div
                      key={itemIdx}
                      className="p-4 rounded-xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-200/30 dark:border-slate-800/30"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h5 className="font-semibold text-slate-800 dark:text-slate-200">
                            {item.name}
                          </h5>
                          <p className="text-xs text-slate-500">
                            {item.calories_per_100g} kcal per 100g
                          </p>
                        </div>
                        {item.restaurant_available && (
                          <span className="px-2 py-1 text-[10px] font-medium rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                            Available
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {item.reason}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Sidebar Info Column */}
        <div className="space-y-4">
          {/* Daily Calorie Target */}
          <div className="glass-panel p-5 rounded-2xl">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 rounded-lg bg-rose-100 dark:bg-rose-950/30">
                <Beef className="w-4 h-4 text-rose-500" />
              </div>
              <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm">
                Daily Calorie Target
              </h4>
            </div>
            <p className="text-3xl font-extrabold text-rose-600 dark:text-rose-400">
              {recommendations.daily_calorie_target}
              <span className="text-xs font-medium text-slate-500 ml-1">kcal</span>
            </p>
          </div>

          {/* Hydration */}
          <div className="glass-panel p-5 rounded-2xl">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 rounded-lg bg-rose-100 dark:bg-rose-950/30">
                <GlassWater className="w-4 h-4 text-rose-500" />
              </div>
              <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm">
                Hydration Goal
              </h4>
            </div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {recommendations.hydration}
            </p>
          </div>

{/* Foods to Avoid */}
          {recommendations.foods_to_avoid && recommendations.foods_to_avoid.length > 0 && (
            <div className="glass-panel p-5 rounded-2xl">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-2 rounded-lg bg-rose-100 dark:bg-rose-950/30">
                  <ShieldAlert className="w-4 h-4 text-rose-500" />
                </div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm">
                  Foods to Avoid
                </h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {recommendations.foods_to_avoid.map((food, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 text-[10px] font-medium rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400"
                  >
                    {food}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Recommended Foods */}
          {recommendations.recommended_foods && recommendations.recommended_foods.length > 0 && (
            <div className="glass-panel p-5 rounded-2xl">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-2 rounded-lg bg-rose-100 dark:bg-rose-950/30">
                  <Apple className="w-4 h-4 text-rose-500" />
                </div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm">
                  Recommended Foods
                </h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {recommendations.recommended_foods.map((food, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 text-[10px] font-medium rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400"
                  >
                    {food}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Lifestyle Advice */}
          {recommendations.lifestyle && recommendations.lifestyle.length > 0 && (
            <div className="glass-panel p-5 rounded-2xl">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-2 rounded-lg bg-rose-100 dark:bg-rose-950/30">
                  <HeartPulse className="w-4 h-4 text-rose-500" />
                </div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm">
                  Lifestyle Advice
                </h4>
              </div>
              <ul className="space-y-1.5">
                {recommendations.lifestyle.map((tip, idx) => (
                  <li key={idx} className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-1">
                    <span className="text-emerald-500 mt-0.5">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Daily Summary */}
      <div className="glass-panel p-6 rounded-2xl">
        <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
          <Droplet className="w-4 h-4 text-rose-500" />
          Daily Nutrition Summary
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="text-center p-3 rounded-xl bg-slate-50/50 dark:bg-slate-900/30">
            <p className="text-xs text-slate-500 mb-1">Calories</p>
            <p className="text-lg font-bold text-slate-800 dark:text-slate-200">
              {recommendations.daily_summary.calories}
            </p>
          </div>
          <div className="text-center p-3 rounded-xl bg-slate-50/50 dark:bg-slate-900/30">
            <p className="text-xs text-slate-500 mb-1">Protein</p>
            <p className="text-lg font-bold text-slate-800 dark:text-slate-200">
              {recommendations.daily_summary.protein_g}g
            </p>
          </div>
          <div className="text-center p-3 rounded-xl bg-slate-50/50 dark:bg-slate-900/30">
            <p className="text-xs text-slate-500 mb-1">Carbs</p>
            <p className="text-lg font-bold text-slate-800 dark:text-slate-200">
              {recommendations.daily_summary.carbs_g}g
            </p>
          </div>
          <div className="text-center p-3 rounded-xl bg-slate-50/50 dark:bg-slate-900/30">
            <p className="text-xs text-slate-500 mb-1">Fat</p>
            <p className="text-lg font-bold text-slate-800 dark:text-slate-200">
              {recommendations.daily_summary.fat_g}g
            </p>
          </div>
          <div className="text-center p-3 rounded-xl bg-slate-50/50 dark:bg-slate-900/30">
            <p className="text-xs text-slate-500 mb-1">Fiber</p>
            <p className="text-lg font-bold text-slate-800 dark:text-slate-200">
              {recommendations.daily_summary.fiber_g}g
            </p>
          </div>
        </div>
      </div>

      {/* Warnings */}
      {recommendations.warnings && recommendations.warnings.length > 0 && (
        <div className="glass-panel p-5 rounded-2xl border border-rose-200/50 dark:border-rose-950/30">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-rose-100 dark:bg-rose-950/30 mt-0.5">
              <AlertCircle className="w-4 h-4 text-rose-500" />
            </div>
            <div>
              <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-2">
                Clinical Warnings
              </h4>
              <ul className="space-y-1">
                {recommendations.warnings.map((warning, idx) => (
                  <li key={idx} className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-1">
                    <span className="text-rose-500 mt-0.5">•</span>
                    <span>{warning}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Recommendations;
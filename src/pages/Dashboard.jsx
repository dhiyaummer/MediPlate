import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, LineChart, Line } from 'recharts';
import { 
  Plus, 
  Trash2, 
  Droplet, 
  Scale, 
  Activity, 
  Sparkles,
  Search,
  MessageSquareWarning,
  Utensils,
  ArrowRight,
  Heart,
  ShieldAlert,
  Apple,
  Coffee,
  Moon,
  Dumbbell,
  Pill,
  Calendar,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Link } from 'react-router-dom';
import { getRecommendations } from '../api/foods';
import { getOrders } from '../api/orders';
import { getProfile } from '../api/auth';

const Dashboard = () => {
  const { 
    foodLogs, 
    addFoodLog, 
    removeFoodLog, 
    waterDrank, 
    changeWater, 
    targets, 
    totals,
  } = useApp();
  
  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newFood, setNewFood] = useState({
    name: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    category: 'Snack',
    portion: '1 Plate'
  });
  
  const [recommendations, setRecommendations] = useState(null);
  const [loadingRecs, setLoadingRecs] = useState(true);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // Fetch profile, recommendations and orders on mount
  useEffect(() => {
    fetchProfile();
    fetchRecommendations();
    fetchOrders();
  }, []);

  const fetchProfile = async () => {
    setLoadingProfile(true);
    try {
      const data = await getProfile();
      setProfile(data);
    } catch (err) {
      console.error('Failed to fetch profile:', err);
    } finally {
      setLoadingProfile(false);
    }
  };

  const fetchRecommendations = async () => {
    setLoadingRecs(true);
    try {
      const data = await getRecommendations();
      setRecommendations(data);
    } catch (err) {
      console.error('Failed to fetch recommendations:', err);
    } finally {
      setLoadingRecs(false);
    }
  };

  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const data = await getOrders();
      setOrders(data.orders || []);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoadingOrders(false);
    }
  };

  const handleLogSubmit = (e) => {
    e.preventDefault();
    if (!newFood.name || !newFood.calories) return;
    addFoodLog(newFood);
    setNewFood({
      name: '',
      calories: '',
      protein: '',
      carbs: '',
      fat: '',
      category: 'Snack',
      portion: '1 Plate'
    });
    setShowAddModal(false);
  };

  // Pie chart calculation
  const remCalories = Math.max(0, targets.calories - totals.calories);
  const caloriePercent = Math.min(100, Math.round((totals.calories / targets.calories) * 100));

  const calorieData = [
    { name: 'Consumed', value: totals.calories, color: '#e11d48' },
    { name: 'Remaining', value: remCalories, color: '#f1f5f9' }
  ];
  const isDarkMode = document.documentElement.classList.contains('dark');
  if (isDarkMode) {
    calorieData[1].color = '#1f2937';
  }

  // Macro progress details
  const macroItems = [
    { label: 'Prot.', name: 'Protein', consumed: totals.protein, target: targets.protein, color: 'bg-rose-500', text: 'text-rose-600 dark:text-rose-400' },
    { label: 'Carbs', name: 'Carbs', consumed: totals.carbs, target: targets.carbs, color: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-400' },
    { label: 'Fat', name: 'Fat', consumed: totals.fat, target: targets.fat, color: 'bg-indigo-500', text: 'text-indigo-600 dark:text-indigo-400' }
  ];

  // Health score calculation
  const getHealthScore = () => {
    if (!profile?.medical_conditions || profile.medical_conditions.length === 0) return 85;
    if (recommendations?.risk_level === 'Healthy') return 75;
    if (recommendations?.risk_level === 'Moderate Risk') return 55;
    return 35;
  };

  const getHealthScoreColor = () => {
    const score = getHealthScore();
    if (score >= 70) return 'text-emerald-500';
    if (score >= 40) return 'text-amber-500';
    return 'text-rose-500';
  };

  // Mock data for charts
  const riskHistoryData = [
    { date: 'Jan', score: 65 },
    { date: 'Feb', score: 68 },
    { date: 'Mar', score: 72 },
    { date: 'Apr', score: 69 },
    { date: 'May', score: 74 },
    { date: 'Jun', score: getHealthScore() },
  ];

  const orderAnalytics = {
    healthyOrders: orders.filter(o => o.overall_order_score === 'Healthy').length,
    riskyOrders: orders.filter(o => o.overall_order_score !== 'Healthy').length,
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-1">
      {/* Dynamic Health Warning Indicator */}
      {profile?.medical_conditions?.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 flex items-start gap-3">
          <MessageSquareWarning className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-sm">Active Medical Constraints Detected</h4>
            <p className="text-xs opacity-90 leading-relaxed mt-0.5">
              Your diet planner is restricting {profile.medical_conditions.join(' & ')} risk groups. Low Sodium & Low Glycemic values are automatically prioritized across tabs.
            </p>
          </div>
        </div>
      )}

      {/* Welcome Card */}
      <div className="glass-panel p-6 rounded-3xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-xl">
              Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'}, {profile?.full_name?.split(' ')[0] || 'User'}!
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <p className="text-xs text-slate-500">Health Score</p>
              <p className={`text-3xl font-extrabold ${getHealthScoreColor()}`}>{getHealthScore()}</p>
            </div>
            <div className="relative w-16 h-16">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[{ value: getHealthScore() }, { value: 100 - getHealthScore() }]}
                    cx="50%"
                    cy="50%"
                    innerRadius={25}
                    outerRadius={30}
                    startAngle={90}
                    endAngle={-270}
                    dataKey="value"
                  >
                    <Cell fill={getHealthScore() >= 70 ? '#10b981' : getHealthScore() >= 40 ? '#f59e0b' : '#e11d48'} />
                    <Cell fill="#e2e8f0" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Key Tracker Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Calorie Ring Card */}
        <div className="glass-panel p-6 rounded-3xl flex flex-col items-center justify-between text-center min-h-[300px]">
          <div className="w-full flex items-center justify-between">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">Daily Calorie Gauge</h3>
            <span className="text-xs text-rose-550 font-bold bg-rose-50 dark:bg-rose-950/30 px-2.5 py-1 rounded-full">
              {caloriePercent}%
            </span>
          </div>

          <div className="relative w-44 h-44 flex items-center justify-center my-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={calorieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={75}
                  startAngle={90}
                  endAngle={-270}
                  dataKey="value"
                >
                  {calorieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">{totals.calories}</span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest">of {targets.calories} kcal</span>
            </div>
          </div>

          <div className="text-xs text-slate-450 dark:text-slate-400">
            {remCalories > 0 ? `${remCalories} kcal remaining for today` : 'Calorie target achieved'}
          </div>
        </div>

        {/* Macros card */}
        <div className="glass-panel p-6 rounded-3xl flex flex-col justify-between min-h-[300px]">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">Macronutrients Split</h3>
            <Activity className="w-4 h-4 text-emerald-500" />
          </div>

          <div className="space-y-4 py-4">
            {macroItems.map((item) => {
              const pct = Math.min(100, Math.round((item.consumed / item.target) * 100));
              return (
                <div key={item.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-650 dark:text-slate-400">{item.name}</span>
                    <span className="text-slate-500">
                      <b className={item.text}>{item.consumed}g</b> / {item.target}g ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${item.color} rounded-full transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-[11px] text-slate-400 px-1 leading-normal">
            Formulated using a 30:45:25 protein/carb/lipid wellness split.
          </p>
        </div>

        {/* Water Hydration Card */}
        <div className="glass-panel p-6 rounded-3xl flex flex-col justify-between min-h-[300px]">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">Water Hydration</h3>
            <Droplet className="w-5 h-5 text-blue-500 fill-current" />
          </div>

          <div className="flex flex-col items-center py-4">
            <div className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mb-1">
              {waterDrank} <span className="text-sm font-medium text-slate-400">/ {targets.water} glasses</span>
            </div>
            <div className="flex gap-1.5 my-3.5">
              {[...Array(targets.water)].map((_, i) => (
                <div 
                  key={i}
                  className={`w-6 h-9 rounded-md border-2 transition-all duration-300 flex items-end overflow-hidden
                    ${i < waterDrank 
                      ? 'border-blue-500 bg-blue-500/20' 
                      : 'border-slate-250 dark:border-slate-700 bg-transparent'
                    }`}
                >
                  {i < waterDrank && <div className="w-full h-full bg-blue-500 animate-pulse-glow" />}
                </div>
              ))}
            </div>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => changeWater(-1)}
              className="flex-1 py-2.5 rounded-xl border border-slate-250 dark:border-slate-800 text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800/50 font-semibold transition-colors"
            >
              -1 Glass
            </button>
            <button
              onClick={() => changeWater(1)}
              className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-md shadow-blue-550/20 transition-all flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add Glass
            </button>
          </div>
        </div>
      </div>

      {/* Health Overview & Latest AI Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Health Overview */}
        <div className="glass-panel p-6 rounded-3xl">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-500" />
            Health Overview
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30">
              <p className="text-xs text-slate-500 mb-1">Risk Score</p>
              <p className="text-2xl font-extrabold text-rose-600 dark:text-rose-400">
                {recommendations?.risk_level || 'Healthy'}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30">
              <p className="text-xs text-slate-500 mb-1">Conditions</p>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {profile?.medical_conditions?.length > 0 ? profile.medical_conditions.join(', ') : 'None detected'}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30">
              <p className="text-xs text-slate-500 mb-1">Total Reports</p>
              <p className="text-2xl font-extrabold text-slate-800 dark:text-slate-200">3</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30">
              <p className="text-xs text-slate-500 mb-1">Latest Report</p>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Today</p>
            </div>
          </div>
        </div>

        {/* Latest AI Summary */}
        <div className="glass-panel p-6 rounded-3xl">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-rose-500" />
            Latest AI Summary
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {recommendations?.health_message || 'Upload a medical report to receive AI-powered insights.'}
          </p>
        </div>
      </div>

      {/* Today's Recommendations */}
      <div className="glass-panel p-6 rounded-3xl">
        <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
          <Coffee className="w-5 h-5 text-rose-500" />
          Today's Recommendations
        </h3>
        {loadingRecs ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30">
                <div className="h-4 w-20 skeleton-shimmer rounded mb-2"></div>
                <div className="h-3 w-full skeleton-shimmer rounded"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {recommendations?.meals?.slice(0, 4).map((meal, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30">
                <p className="text-xs font-bold text-rose-600 dark:text-rose-400 mb-2">{meal.meal_type}</p>
                <ul className="space-y-1">
                  {meal.items?.slice(0, 2).map((item, i) => (
                    <li key={i} className="text-xs text-slate-600 dark:text-slate-400">
                      • {item.name}
                    </li>
                  ))}
                </ul>
              </div>
            )) || (
              <p className="text-sm text-slate-500">No recommendations available. Upload a medical report.</p>
            )}
          </div>
        )}
      </div>

      {/* Foods To Avoid & Healthy Foods */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Foods To Avoid */}
        <div className="glass-panel p-6 rounded-3xl">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-500" />
            Foods To Avoid
          </h3>
          <div className="flex flex-wrap gap-2">
            {recommendations?.foods_to_avoid?.length > 0 ? (
              recommendations.foods_to_avoid.map((food, idx) => (
                <span key={idx} className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400">
                  {food}
                </span>
              ))
            ) : (
              <p className="text-xs text-slate-500">No foods to avoid. Upload a report for personalized recommendations.</p>
            )}
          </div>
        </div>

        {/* Healthy Foods */}
        <div className="glass-panel p-6 rounded-3xl">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
            <Apple className="w-5 h-5 text-emerald-500" />
            Recommended Foods
          </h3>
          <div className="flex flex-wrap gap-2">
            {recommendations?.recommended_foods?.length > 0 ? (
              recommendations.recommended_foods.map((food, idx) => (
                <span key={idx} className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                  {food}
                </span>
              ))
            ) : (
              <p className="text-xs text-slate-500">No specific recommendations. Upload a report for personalized suggestions.</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="glass-panel p-6 rounded-3xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Clock className="w-5 h-5 text-rose-500" />
            Recent Orders
          </h3>
          <Link to="/orders" className="text-xs text-rose-600 dark:text-rose-400 hover:underline">
            View All
          </Link>
        </div>
        {loadingOrders ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 w-full skeleton-shimmer rounded-xl"></div>
            ))}
          </div>
        ) : orders.length > 0 ? (
          <div className="space-y-3">
            {orders.slice(0, 3).map((order) => (
              <div key={order.id} className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm text-slate-800 dark:text-slate-200">{order.restaurant_name}</p>
                  <p className="text-xs text-slate-500">
                    {order.items?.map(i => i.food_name).join(', ') || 'No items'}
                  </p>
                </div>
                <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full
                  ${order.overall_order_score === 'Healthy' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                  {order.overall_order_score}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No orders yet. Place your first order from the Restaurants page.</p>
        )}
      </div>

      {/* Health Progress Chart */}
      <div className="glass-panel p-6 rounded-3xl">
        <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-rose-500" />
          Health Progress
        </h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={riskHistoryData}>
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} domain={[0, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="score" stroke="#e11d48" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Health Reminders */}
      <div className="glass-panel p-6 rounded-3xl">
        <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-rose-500" />
          Health Reminders
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/30 dark:border-blue-900/30">
            <Droplet className="w-5 h-5 text-blue-500 mb-2" />
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Drink Water</p>
            <p className="text-[10px] text-slate-500">8 glasses daily goal</p>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/30 dark:border-amber-900/30">
            <Dumbbell className="w-5 h-5 text-amber-500 mb-2" />
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Exercise</p>
            <p className="text-[10px] text-slate-500">30 min daily</p>
          </div>
          <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200/30 dark:border-indigo-900/30">
            <Moon className="w-5 h-5 text-indigo-500 mb-2" />
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Sleep</p>
            <p className="text-[10px] text-slate-500">7-8 hours nightly</p>
          </div>
          <div className="p-4 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/30 dark:border-rose-900/30">
            <Pill className="w-5 h-5 text-rose-500 mb-2" />
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Medication</p>
            <p className="text-[10px] text-slate-500">Set reminders</p>
          </div>
        </div>
      </div>

      {/* Daily Logs Listing */}
      <div className="glass-panel p-6 rounded-3xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200 text-lg">Daily Intake Log</h3>
            <p className="text-xs text-slate-400">Confirm meals consumed to update macro summaries.</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold shadow-md shadow-rose-650/25 transition-all text-sm w-fit"
          >
            <Plus className="w-4 h-4" /> Log Custom Meal
          </button>
        </div>

        {foodLogs.length === 0 ? (
          <div className="py-12 border-dashed border-2 border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center text-center mt-6">
            <Utensils className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-3" />
            <h4 className="font-semibold text-slate-700 dark:text-slate-300">No Food Logged Today</h4>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              Use the Add Log button or import meals directly from the Plate Planner tab to track today's nutrition.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {foodLogs.map((log) => (
              <div 
                key={log.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-905/30 border border-slate-200/40 dark:border-slate-800/40 hover:border-rose-500/30 dark:hover:border-rose-500/20 transition-all gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-bold text-sm text-slate-800 dark:text-slate-250">{log.name}</h4>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-455">
                      {log.category}
                    </span>
                    <span className="text-[10px] text-slate-400">{log.portion}</span>
                  </div>
                  <div className="flex gap-4 mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <span>Protein: <b>{log.protein}g</b></span>
                    <span>Carbs: <b>{log.carbs}g</b></span>
                    <span>Fat: <b>{log.fat}g</b></span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-start gap-4">
                  <div className="text-right">
                    <div className="font-extrabold text-sm text-slate-800 dark:text-slate-100">{log.calories} kcal</div>
                    {log.timestamp && <div className="text-[10px] text-slate-400">{log.timestamp}</div>}
                  </div>
                  <button
                    onClick={() => removeFoodLog(log.id)}
                    className="p-2 border border-slate-200 dark:border-slate-850 hover:border-red-500/30 text-slate-400 hover:text-red-500 rounded-xl hover:bg-red-500/5 transition-all"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Custom Log Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#000]/40 backdrop-blur-sm animate-fade-in">
          <div className="glass-panel w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-slate-200/50 dark:border-slate-800/80">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-gradient-to-r from-rose-50/50 to-transparent dark:from-rose-950/20">
              <div>
                <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">Log Nutrition Intake</h3>
                <p className="text-xs text-slate-400">Manually record ingredients or diet portions.</p>
              </div>
              <button 
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center font-bold text-slate-400"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleLogSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="col-span-1 sm:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-455">Food / Ingredient Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Scrambled eggs"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 focus:ring-1 focus:ring-rose-550 focus:border-rose-500 transition-all text-sm"
                    value={newFood.name}
                    onChange={(e) => setNewFood(p => ({ ...p, name: e.target.value }))}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-455">Category</label>
                  <select
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 focus:ring-1 focus:ring-rose-550 focus:border-rose-505 transition-all text-sm text-slate-700 dark:text-slate-300"
                    value={newFood.category}
                    onChange={(e) => setNewFood(p => ({ ...p, category: e.target.value }))}
                  >
                    <option value="Breakfast">Breakfast</option>
                    <option value="Lunch">Lunch</option>
                    <option value="Dinner">Dinner</option>
                    <option value="Snack">Snack</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-455">Serving Size</label>
                  <input
                    type="text"
                    placeholder="e.g. 2 large eggs"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 focus:ring-1 focus:ring-rose-550 focus:border-rose-505 transition-all text-sm"
                    value={newFood.portion}
                    onChange={(e) => setNewFood(p => ({ ...p, portion: e.target.value }))}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-455">Calories (kcal)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="e.g. 140"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 focus:ring-1 focus:ring-rose-550 focus:border-rose-505 transition-all text-sm"
                    value={newFood.calories}
                    onChange={(e) => setNewFood(p => ({ ...p, calories: e.target.value }))}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-455">Protein (g)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 12"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 focus:ring-1 focus:ring-rose-550 focus:border-rose-505 transition-all text-sm"
                    value={newFood.protein}
                    onChange={(e) => setNewFood(p => ({ ...p, protein: e.target.value }))}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-455">Carb (g)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 1"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 focus:ring-1 focus:ring-rose-550 focus:border-rose-505 transition-all text-sm"
                    value={newFood.carbs}
                    onChange={(e) => setNewFood(p => ({ ...p, carbs: e.target.value }))}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-455">Fat (g)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 10"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 focus:ring-1 focus:ring-rose-550 focus:border-rose-505 transition-all text-sm"
                    value={newFood.fat}
                    onChange={(e) => setNewFood(p => ({ ...p, fat: e.target.value }))}
                  />
                </div>
              </div>

              <div className="flex space-x-3 pt-4 border-t border-slate-100 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-sm font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold shadow-md shadow-rose-650/20 transition-all"
                >
                  Log Plate Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
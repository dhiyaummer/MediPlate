import React, { useState, useEffect } from 'react';
import { Sparkles, Activity, ShieldCheck, Plus, Check, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { medicalServices } from '../services/api';
import { PlateSkeleton } from '../components/common/Loader';

const MealPlanner = () => {
  const { userProfile, updateProfile, logMealFromPlanner } = useApp();
  
  const [loading, setLoading] = useState(false);
  const [platePlan, setPlatePlan] = useState(null);
  
  // Local settings toggle to experiment with other conditions
  const [activeConditions, setActiveConditions] = useState(userProfile.conditions);
  const [preference, setPreference] = useState(userProfile.dietaryPreference);
  const [loggedMeals, setLoggedMeals] = useState({}); // Tracking logged states locally

  // Fetch plan based on settings
  const generatePlan = async (isInit = false) => {
    setLoading(true);
    try {
      const data = await medicalServices.generatePlatePlan(activeConditions, preference);
      setPlatePlan(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generatePlan(true);
  }, []);

  const handleConditionToggle = (cond) => {
    setActiveConditions(prev => 
      prev.includes(cond) ? prev.filter(c => c !== cond) : [...prev, cond]
    );
  };

  const handleLogClick = (mealIndex, mealName, calories) => {
    // Generate a temporary mock food object to log
    const mockFood = {
      name: mealName,
      calories: calories,
      protein: activeConditions.includes('diabetes') ? 28 : 35,
      carbs: activeConditions.includes('diabetes') ? 12 : 30,
      fat: activeConditions.includes('hyperlipidemia') ? 6 : 12,
      category: mealIndex === 0 ? 'Breakfast' : mealIndex === 1 ? 'Lunch' : 'Dinner',
      portion: '1 Recommended Portion'
    };

    // Log it through context
    logMealFromPlanner('meal-1'); // Trigger generic log trigger
    // Also track local button click state
    setLoggedMeals(p => ({ ...p, [mealIndex]: true }));
  };

  // Sync back local profiles
  const saveProfileConditions = () => {
    updateProfile({
      ...userProfile,
      conditions: activeConditions,
      dietaryPreference: preference
    });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-1">
      {/* Configuration Header Row */}
      <div className="glass-panel p-6 rounded-3xl grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
        <div className="space-y-1">
          <h3 className="font-bold text-slate-800 dark:text-slate-200">Plate Configurator</h3>
          <p className="text-xs text-slate-400">Select active clinical guidelines to reshape portions.</p>
        </div>

        {/* Condition Checkboxes */}
        <div className="flex flex-wrap gap-2.5">
          {['diabetes', 'hypertension', 'hyperlipidemia', 'obesity'].map((cond) => {
            const isSelected = activeConditions.includes(cond);
            const labelMap = {
              diabetes: 'Diabetes Monitor',
              hypertension: 'Hypertension Guard',
              hyperlipidemia: 'Cholesterol Care',
              obesity: 'Fat Restriction',
            };
            return (
              <button
                key={cond}
                onClick={() => handleConditionToggle(cond)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-200 border
                  ${isSelected
                    ? 'bg-rose-600 border-rose-600 text-white shadow-md shadow-rose-600/15'
                    : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/30'
                  }`}
              >
                {labelMap[cond]}
              </button>
            );
          })}
        </div>

        {/* Action Trigger Buttons */}
        <div className="flex gap-2 justify-end">
          <button
            onClick={saveProfileConditions}
            className="px-4 py-2.5 rounded-xl border border-slate-250 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-xs font-semibold text-slate-600 dark:text-slate-350 transition-colors"
            title="Save these conditions to your main profile settings"
          >
            Apply to Profile
          </button>
          
          <button
            onClick={() => generatePlan(false)}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-rose-600 hover:bg-slate-800 dark:hover:bg-rose-700 text-white text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4 text-rose-350 dark:text-white" />
            Generate Plate AI
          </button>
        </div>
      </div>

      {/* Main plate constructor split panel */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="col-span-1 lg:col-span-2">
            <PlateSkeleton />
          </div>
          <div className="glass-panel p-6 rounded-3xl space-y-4">
            <div className="h-6 w-1/3 skeleton-shimmer rounded"></div>
            <div className="h-24 w-full skeleton-shimmer rounded-xl"></div>
            <div className="h-10 w-full skeleton-shimmer rounded-xl"></div>
            <div className="h-10 w-full skeleton-shimmer rounded-xl"></div>
          </div>
        </div>
      ) : (
        platePlan && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Visual Plate Card */}
            <div className="glass-panel p-6 rounded-3xl col-span-1 lg:col-span-2 flex flex-col items-center justify-between text-center min-h-[460px]">
              <div>
                <h3 className="font-bold text-slate-800 dark:text-slate-100">AI Portional Dinner Plate</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-lg mx-auto">
                  {platePlan.description}
                </p>
              </div>

              {/* Graphical Plate SVG/CSS representation */}
              <div className="relative w-64 h-64 md:w-72 md:h-72 my-7 flex items-center justify-center">
                {/* Outermost rim */}
                <div className="absolute inset-0 rounded-full border-[10px] border-slate-200/90 dark:border-slate-800/80 bg-white dark:bg-[#121824] shadow-xl dark:shadow-none relative">
                  {/* Outer glow ring */}
                  <div className="absolute inset-[-11px] rounded-full border border-rose-500/10 animate-pulse-glow pointer-events-none" />

                  {/* Slices of food: Styled using conic gradients or absolute position tags */}
                  {/* Dynamic gradients mapping portions */}
                  <div 
                    className="absolute inset-[8px] rounded-full overflow-hidden transition-all duration-700"
                    style={{
                      background: `conic-gradient(
                        #f43f5e 0% ${platePlan.protein}%, 
                        #eab308 ${platePlan.protein}% ${platePlan.protein + platePlan.carbs}%,
                        #10b981 ${platePlan.protein + platePlan.carbs}% 100%
                      )`
                    }}
                  >
                    {/* Inner hollow plate center represent clinical table style */}
                    <div className="absolute inset-[32px] rounded-full bg-white dark:bg-[#121824] shadow-inner flex flex-col items-center justify-center p-3 border border-slate-100 dark:border-slate-900">
                      <div className="bg-rose-50 dark:bg-rose-950/20 p-2 rounded-full text-rose-500 mb-1">
                        <Activity className="w-5 h-5 animate-pulse" />
                      </div>
                      <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">MediPlate Ring</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Indicator Legends */}
              <div className="flex gap-4 justify-center flex-wrap pt-2">
                <span className="flex items-center gap-1.5 text-xs text-slate-650 dark:text-slate-350">
                  <span className="w-3   h-3 rounded-full bg-rose-500"></span>
                  Lean Protein: <b>{platePlan.protein}%</b>
                </span>
                <span className="flex items-center gap-1.5 text-xs text-slate-650 dark:text-slate-350">
                  <span className="w-3 h-3 rounded-full bg-amber-500"></span>
                  Complex Carbs: <b>{platePlan.carbs}%</b>
                </span>
                <span className="flex items-center gap-1.5 text-xs text-slate-650 dark:text-slate-350">
                  <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                  Fibers / Veggies: <b>{platePlan.veggies}%</b>
                </span>
              </div>
            </div>

            {/* AI Portioned Recommendations & Insights */}
            <div className="glass-panel p-6 rounded-3xl flex flex-col justify-between space-y-6">
              <div>
                <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-500" />
                  Clinical Plate Tips
                </h3>
                <ul className="mt-3.5 space-y-2.5">
                  {platePlan.recommendations.map((rec, i) => (
                    <li key={i} className="flex gap-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      <span className="font-bold text-rose-600 dark:text-rose-455 select-none">{i+1}.</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action: log items */}
              <div className="space-y-3 pt-6 border-t border-slate-100 dark:border-slate-800">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Recommended Menu</h4>
                
                {platePlan.recommendedMeals.map((meal, index) => (
                  <div 
                    key={index}
                    className="p-3 bg-slate-50 dark:bg-slate-905/30 border border-slate-205/30 dark:border-slate-800/30 rounded-xl flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">{meal.category}</div>
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-200 mt-0.5">{meal.name}</div>
                      <div className="text-[10px] text-slate-500">{meal.calories} kcal • {meal.macros}</div>
                    </div>

                    <button
                      onClick={() => handleLogClick(index, meal.name, meal.calories)}
                      disabled={loggedMeals[index]}
                      className={`p-2 rounded-lg transition-all flex items-center justify-center
                        ${loggedMeals[index]
                          ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-450 border border-emerald-200 dark:border-emerald-950'
                          : 'bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/20 dark:text-rose-450 hover:dark:bg-rose-950/30'
                        }`}
                      title={loggedMeals[index] ? 'Logged' : 'Add of plate logs'}
                    >
                      {loggedMeals[index] ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )
      )}
    </div>
  );
};

export default MealPlanner;

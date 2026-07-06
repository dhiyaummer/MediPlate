import React, { useState, useEffect } from 'react';
import { BookOpen, Clock, BarChart, Check, Plus, Tag, HelpCircle, Utensils, Heart, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { medicalServices } from '../services/api';
import { Spinner } from '../components/common/Loader';

const Recipes = () => {
  const { addFoodLog } = useApp();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedTag, setSelectedTag] = useState('');
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [loggedRecipes, setLoggedRecipes] = useState({});

  const loadRecipes = async (tag = '') => {
    setLoading(true);
    try {
      const data = await medicalServices.getRecipes(tag);
      setRecipes(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecipes(selectedTag);
  }, [selectedTag]);

  const handleLogRecipe = (recipe) => {
    addFoodLog({
      name: recipe.name,
      calories: recipe.calories,
      protein: recipe.protein,
      carbs: recipe.carbs,
      fat: recipe.fat,
      category: 'Lunch', // default Category
      portion: '1 Recipe Bowl',
    });
    setLoggedRecipes(p => ({ ...p, [recipe.id]: true }));
  };

  const recipeTags = [
    { label: 'All Recipes', value: '' },
    { label: 'Heart Healthy', value: 'Heart' },
    { label: 'Low Sodium', value: 'Sodium' },
    { label: 'Diabetic Safe', value: 'Diabetic' },
    { label: 'High Protein', value: 'Protein' },
    { label: 'Vegan', value: 'Vegan' }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-1">
      {/* Filtering header */}
      <div className="glass-panel p-5 rounded-3xl flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="space-y-1 self-start sm:self-center">
          <h3 className="font-bold text-slate-800 dark:text-slate-100">Recipe Database</h3>
          <p className="text-xs text-slate-400">Meals configured against metabolic guidelines.</p>
        </div>

        {/* Tags list */}
        <div className="flex flex-wrap gap-2 justify-end w-full sm:w-auto">
          {recipeTags.map((tag) => {
            const isSelected = selectedTag === tag.value;
            return (
              <button
                key={tag.label}
                onClick={() => setSelectedTag(tag.value)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all border
                  ${isSelected
                    ? 'bg-rose-600 border-rose-600 text-white shadow-md shadow-rose-600/10'
                    : 'border-slate-205 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/30'
                  }`}
              >
                {tag.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid listing */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-12">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="glass-panel p-6 rounded-3xl space-y-4">
              <div className="h-6 w-2/3 skeleton-shimmer rounded"></div>
              <div className="h-32 w-full skeleton-shimmer rounded-xl"></div>
            </div>
          ))}
        </div>
      ) : recipes.length === 0 ? (
        <div className="py-16 border-dashed border-2 border-slate-200 dark:border-slate-800 rounded-3xl text-center flex flex-col items-center justify-grid">
          <HelpCircle className="w-12 h-12 text-slate-300 dark:text-slate-750 mb-3" />
          <h4 className="font-bold text-slate-700 dark:text-slate-350">No recipes matched the tag filter</h4>
          <p className="text-xs text-slate-400 mt-1">Try toggling different filters or reset to All Recipes.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-12">
          {recipes.map((recipe) => (
            <div 
              key={recipe.id}
              className="glass-panel p-6 rounded-3xl flex flex-col justify-between space-y-4 glass-panel-hover"
            >
              <div>
                <div className="flex justify-between items-start gap-4">
                  <h4 className="font-bold text-base text-slate-800 dark:text-slate-100 hover:text-rose-600 dark:hover:text-rose-455 transition-colors cursor-pointer" onClick={() => setSelectedRecipe(recipe)}>
                    {recipe.name}
                  </h4>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-455 border border-rose-100 dark:border-rose-950 flex-shrink-0">
                    {recipe.difficulty}
                  </span>
                </div>

                <div className="flex gap-3 text-xs text-slate-450 dark:text-slate-500 mt-2 font-medium">
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {recipe.prepTime}</span>
                  <span>•</span>
                  <span>{recipe.calories} kcal</span>
                </div>

                {/* Macro breakdown summary */}
                <div className="flex gap-4 p-3 bg-slate-50/50 dark:bg-slate-905/20 border border-slate-250/20 dark:border-slate-800/30 rounded-2xl mt-4 text-xs text-slate-600 dark:text-slate-400 justify-around">
                  <span>P: <b className="text-rose-600 dark:text-rose-450">{recipe.protein}g</b></span>
                  <span>C: <b className="text-amber-500">{recipe.carbs}g</b></span>
                  <span>F: <b className="text-indigo-500">{recipe.fat}g</b></span>
                  <span>Na: <b>{recipe.sodium}</b></span>
                </div>

                {/* Tag Pills */}
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {recipe.tags.map((t, idx) => (
                    <span 
                      key={idx} 
                      className="text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded bg-slate-100 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 border border-slate-200/50 dark:border-slate-800"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => setSelectedRecipe(recipe)}
                  className="flex-1 py-2.5 rounded-xl border border-rose-200 dark:border-rose-950/50 text-rose-600 dark:text-rose-455 hover:bg-rose-50 dark:hover:bg-rose-950/25 font-semibold text-xs transition-colors flex items-center justify-center gap-1"
                >
                  View Blueprint <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleLogRecipe(recipe)}
                  disabled={loggedRecipes[recipe.id]}
                  className={`flex-1 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1
                    ${loggedRecipes[recipe.id]
                      ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-450 border border-emerald-250 dark:border-emerald-950'
                      : 'bg-rose-100 hover:bg-rose-154 dark:bg-rose-600 dark:hover:bg-rose-700 text-rose-950 dark:text-white shadow-sm'
                    }`}
                >
                  {loggedRecipes[recipe.id] ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Logged!
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" /> Log to Day
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recipe details modal */}
      {selectedRecipe && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#05060d]/50 backdrop-blur-md animate-fade-in overflow-y-auto">
          <div className="glass-panel w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border border-slate-200/50 dark:border-slate-800/80 my-8">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-start bg-gradient-to-r from-rose-50/50 to-transparent dark:from-rose-950/15 gap-4">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-455 border border-rose-100 dark:border-rose-950 mb-1 inline-block">
                  {selectedRecipe.difficulty} Recipe
                </span>
                <h3 className="font-extrabold text-xl text-slate-800 dark:text-slate-100 leading-tight">{selectedRecipe.name}</h3>
                <p className="text-xs text-slate-400 mt-1">Ready in {selectedRecipe.prepTime} • {selectedRecipe.calories} kcal</p>
              </div>
              <button 
                onClick={() => setSelectedRecipe(null)}
                className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center font-bold text-slate-400 text-lg flex-shrink-0"
              >
                &times;
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
              
              {/* Macros bar */}
              <div className="grid grid-cols-4 gap-2 text-center p-3.5 bg-slate-50 dark:bg-slate-905/30 border border-slate-205/30 dark:border-slate-800/30 rounded-2xl">
                <div>
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">Protein</div>
                  <div className="font-extrabold text-slate-800 dark:text-slate-200 text-sm mt-0.5 text-rose-550">{selectedRecipe.protein}g</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">Carbohydrates</div>
                  <div className="font-extrabold text-slate-800 dark:text-slate-200 text-sm mt-0.5 text-amber-500">{selectedRecipe.carbs}g</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">Healthy Fats</div>
                  <div className="font-extrabold text-slate-800 dark:text-slate-200 text-sm mt-0.5 text-indigo-500">{selectedRecipe.fat}g</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">Sodium</div>
                  <div className="font-extrabold text-slate-800 dark:text-slate-200 text-sm mt-0.5 text-slate-600 dark:text-slate-400">{selectedRecipe.sodium}</div>
                </div>
              </div>

              {/* Ingredients list */}
              <div className="space-y-2.5">
                <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-widest flex items-center gap-1.5">
                  <Utensils className="w-4 h-4 text-rose-500" />
                  Required Ingredients
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-slate-50/50 dark:bg-slate-905/10 p-4 border border-slate-100 dark:border-slate-805/30 rounded-2xl">
                  {selectedRecipe.ingredients.map((ing, idx) => (
                    <li key={idx} className="text-xs text-slate-650 dark:text-slate-350 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-rose-550 rounded-full flex-shrink-0" />
                      <span>{ing}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Prep steps */}
              <div className="space-y-4">
                <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-widest flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-rose-500" />
                  Preparation Blueprint
                </h4>
                <ol className="space-y-3.5 pl-1">
                  {selectedRecipe.instructions.map((step, idx) => (
                    <li key={idx} className="flex gap-3 text-xs text-slate-650 dark:text-slate-350 leading-relaxed">
                      <span className="font-extrabold text-rose-500 dark:text-rose-455 text-sm bg-rose-50 dark:bg-rose-950/20 w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0">
                        {idx + 1}
                      </span>
                      <span className="mt-0.5">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

            </div>

            {/* Modal Actions */}
            <div className="p-6 border-t border-slate-104 dark:border-slate-850 flex space-x-3.5">
              <button
                type="button"
                onClick={() => setSelectedRecipe(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-xs font-semibold transition-colors"
              >
                Dismiss Details
              </button>
              <button
                type="button"
                onClick={() => {
                  handleLogRecipe(selectedRecipe);
                  setSelectedRecipe(null);
                }}
                disabled={loggedRecipes[selectedRecipe.id]}
                className={`flex-1 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5
                  ${loggedRecipes[selectedRecipe.id]
                    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20'
                    : 'bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/10'
                  }`}
              >
                {loggedRecipes[selectedRecipe.id] ? (
                  <>
                    <Check className="w-4 h-4" /> Plate Logged!
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" /> Log this Recipe
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default Recipes;

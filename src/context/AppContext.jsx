import { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

const DEFAULT_PROFILE = {
  name: 'Alex Jameson',
  age: 38,
  gender: 'Male',
  weight: 84, // kg
  height: 180, // cm
  targetWeight: 75, // kg
  activityLevel: 'Moderate',
  conditions: ['hypertension', 'hyperlipidemia'], // defaults
  dietaryPreference: 'Low Sodium',
};

const DEFAULT_MEALS = [
  {
    id: 'meal-1',
    name: 'Egg White & Avocado Toast',
    calories: 320,
    protein: 22,
    carbs: 24,
    fat: 12,
    category: 'Breakfast',
    portion: '1 Plate',
    logged: true,
  },
  {
    id: 'meal-2',
    name: 'Herb Grilled Chicken Breast with Quinoa & Steamed Broccoli',
    calories: 490,
    protein: 48,
    carbs: 45,
    fat: 11,
    category: 'Lunch',
    portion: '1 Plate',
    logged: true,
  },
  {
    id: 'meal-3',
    name: 'Pan-Seared Cod with Lemon Asparagus',
    calories: 360,
    protein: 38,
    carbs: 18,
    fat: 9,
    category: 'Dinner',
    portion: '1 Plate',
    logged: false,
  },
  {
    id: 'meal-4',
    name: 'Mixed Berries with Fat-free Greek Yogurt',
    calories: 140,
    protein: 15,
    carbs: 16,
    fat: 1,
    category: 'Snack',
    portion: '1 cup',
    logged: true,
  }
];

export const AppProvider = ({ children }) => {
  const [userProfile, setUserProfile] = useState(() => {
    const saved = localStorage.getItem('mediplate_profile');
    return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
  });

  const [mealPlan, setMealPlan] = useState(() => {
    const saved = localStorage.getItem('mediplate_meals');
    return saved ? JSON.parse(saved) : DEFAULT_MEALS;
  });

  const [foodLogs, setFoodLogs] = useState(() => {
    const saved = localStorage.getItem('mediplate_logs');
    // Default logged items from DEFAULT_MEALS to show full charts on first load
    return saved ? JSON.parse(saved) : DEFAULT_MEALS.filter(m => m.logged);
  });

  const [searchHistory, setSearchHistory] = useState(() => {
    const saved = localStorage.getItem('mediplate_search');
    return saved ? JSON.parse(saved) : [
      { id: '1', food: 'Salted French Fries', result: 'Caution', warning: 'High Sodium (480mg). Avoid with Hypertension.' },
      { id: '2', food: 'Fresh Spinach', result: 'Excellent', warning: 'Low Sodium, High Potassium. Highly recommended.' }
    ];
  });

  // Calculate targets dynamically based on weight/activity
  const calculateTargets = () => {
    // Basic BMR estimation: 10 * weight + 6.25 * height - 5 * age + 5 (Mifflin-St Jeor)
    const bmr = 10 * userProfile.weight + 6.25 * userProfile.height - 5 * userProfile.age + 5;
    let multiplier = 1.2;
    if (userProfile.activityLevel === 'Light') multiplier = 1.375;
    if (userProfile.activityLevel === 'Moderate') multiplier = 1.55;
    if (userProfile.activityLevel === 'Active') multiplier = 1.725;

    const maintenanceCalories = Math.round(bmr * multiplier);
    // target calorie deficit/surplus
    const targetCalories = userProfile.weight > userProfile.targetWeight 
      ? maintenanceCalories - 450 
      : userProfile.weight < userProfile.targetWeight 
        ? maintenanceCalories + 300 
        : maintenanceCalories;

    // Macro splits: 30% Protein, 45% Carbs, 25% Fat
    const targetProtein = Math.round((targetCalories * 0.3) / 4);
    const targetCarbs = Math.round((targetCalories * 0.45) / 4);
    const targetFat = Math.round((targetCalories * 0.25) / 9);

    return {
      calories: targetCalories,
      protein: targetProtein,
      carbs: targetCarbs,
      fat: targetFat,
      water: 8 // default cups
    };
  };

  const targets = calculateTargets();

  // Accumulate totals logs
  const totals = foodLogs.reduce((acc, curr) => {
    return {
      calories: acc.calories + curr.calories,
      protein: acc.protein + curr.protein,
      carbs: acc.carbs + curr.carbs,
      fat: acc.fat + curr.fat,
      water: acc.water // handled separatery
    };
  }, { calories: 0, protein: 0, carbs: 0, fat: 0 });

  const [waterDrank, setWaterDrank] = useState(() => {
    const saved = localStorage.getItem('mediplate_water');
    return saved ? parseInt(saved, 10) : 4;
  });

  // Keep localStorage sync'ed
  useEffect(() => {
    localStorage.setItem('mediplate_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('mediplate_meals', JSON.stringify(mealPlan));
  }, [mealPlan]);

  useEffect(() => {
    localStorage.setItem('mediplate_logs', JSON.stringify(foodLogs));
  }, [foodLogs]);

  useEffect(() => {
    localStorage.setItem('mediplate_water', waterDrank.toString());
  }, [waterDrank]);

  useEffect(() => {
    localStorage.setItem('mediplate_search', JSON.stringify(searchHistory));
  }, [searchHistory]);

  const updateProfile = (profile) => {
    setUserProfile(profile);
  };

  const addFoodLog = (food) => {
    const newLog = {
      id: `log-${Date.now()}`,
      name: food.name,
      calories: parseInt(food.calories, 10) || 0,
      protein: parseInt(food.protein, 10) || 0,
      carbs: parseInt(food.carbs, 10) || 0,
      fat: parseInt(food.fat, 10) || 0,
      category: food.category || 'Snack',
      portion: food.portion || '1 Ser.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setFoodLogs(prev => [...prev, newLog]);
  };

  const removeFoodLog = (id) => {
    setFoodLogs(prev => prev.filter(log => log.id !== id));
  };

  const logMealFromPlanner = (mealId) => {
    const meal = mealPlan.find(m => m.id === mealId);
    if (meal) {
      // Mark as logged in planner
      setMealPlan(prev => prev.map(m => m.id === mealId ? { ...m, logged: true } : m));
      // Add to logs
      addFoodLog(meal);
    }
  };

  const addSearchHistory = (food, result, warning) => {
    setSearchHistory(prev => [
      { id: Date.now().toString(), food, result, warning },
      ...prev.slice(0, 9) // Keep last 10
    ]);
  };

  const changeWater = (amount) => {
    setWaterDrank(prev => Math.max(0, prev + amount));
  };

  return (
    <AppContext.Provider
      value={{
        userProfile,
        updateProfile,
        mealPlan,
        setMealPlan,
        foodLogs,
        addFoodLog,
        removeFoodLog,
        logMealFromPlanner,
        waterDrank,
        changeWater,
        searchHistory,
        addSearchHistory,
        targets,
        totals,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

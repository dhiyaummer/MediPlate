import axios from 'axios';

// Create a configured Axios instance
const apiClient = axios.create({
  baseURL: 'https://api.mediplateai.local/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor for premium standard logging or tokens
apiClient.interceptors.request.use(
  (config) => {
    // console.log(`[API Request] ${config.method.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // console.log('[API Error]', error);
    return Promise.reject(error);
  }
);

// Simulated delay helper
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Mock database lists
const MOCK_RECIPES = [
  {
    id: 'rec-1',
    name: 'Clinical Low-Sodium Salmon Quinoa',
    calories: 490,
    protein: 42,
    carbs: 38,
    fat: 16,
    prepTime: '25 mins',
    difficulty: 'Easy',
    sodium: '110mg',
    sugar: '2g',
    tags: ['Heart Healthy', 'Low Sodium', 'High Protein'],
    ingredients: [
      '6 oz Fresh Salmon Fillet',
      '1/2 cup Organic Quinoa',
      '1 cup Steamed Broccoli Florets',
      '1 tbsp Extra Virgin Olive Oil',
      '1/2 Lemon (juiced)',
      'Fresh Herbs (Dill, Parsley, Garlic powder)'
    ],
    instructions: [
      'Rinse quinoa and boil in 1 cup of water for 15 minutes until light and fluffy.',
      'Season the salmon fillet with fresh dill, garlic powder, and lemon juice (do not add table salt).',
      'Heat olive oil in a non-stick pan over medium-high heat. Sear salmon for 4 minutes on each side.',
      'Steam broccoli florets in a microwave steamer pouch for 3 minutes.',
      'Assemble the bowl by placing quinoa as the base, top with salmon and broccoli, and drizzle lemon juice.'
    ]
  },
  {
    id: 'rec-2',
    name: 'Diabetic-Friendly Turkey Lettuce Wraps',
    calories: 310,
    protein: 32,
    carbs: 12,
    fat: 10,
    prepTime: '15 mins',
    difficulty: 'Easy',
    sodium: '250mg',
    sugar: '1g',
    tags: ['Keto Friendly', 'Low Glycemic', 'Diabetic Safe'],
    ingredients: [
      '6 oz Lean Ground Turkey (93%)',
      '3 Large Romaine Lettuce Leaves',
      '1/4 cup Diced Bell Peppers',
      '1 tbsp Green Onions',
      '1/2 tsp Sesame Oil',
      '1 tbsp Low-Sodium Soy Sauce'
    ],
    instructions: [
      'Heat sesame oil in a small pan, add ground turkey and brown for 6-8 minutes.',
      'Stir in bell peppers and low-sodium soy sauce. Cook for 2 more minutes.',
      'Wash Romaine lettuce leaves and dry them thoroughly.',
      'Spoon cooked turkey mixtures into the lettuce pockets, garnish with chopped green onions and serve.'
    ]
  },
  {
    id: 'rec-3',
    name: 'Potassium-Rich Avocado Spinach Berry smoothie',
    calories: 240,
    protein: 8,
    carbs: 28,
    fat: 12,
    prepTime: '5 mins',
    difficulty: 'Easy',
    sodium: '40mg',
    sugar: '8g',
    tags: ['Potassium Boost', 'Vegan', 'Anti-Inflammatory'],
    ingredients: [
      '1/2 Ripe Avocado',
      '1 cup Organic Baby Spinach leaves',
      '1/2 cup Fresh Blueberries',
      '1 cup Unsweetened Almond Milk',
      '1 tbsp Chia seeds'
    ],
    instructions: [
      'Add all dry ingredients (spinach, avocado, blueberries, chia seeds) into a high-speed blender.',
      'Pour almond milk over the top.',
      'Blend on high speed for 90 seconds until perfectly creamy.',
      'Pour into a tall glass. Let sit for 2 minutes for chia seeds to swell, then enjoy!'
    ]
  },
  {
    id: 'rec-4',
    name: 'Oats & Berries Yogurt Compote',
    calories: 280,
    protein: 16,
    carbs: 42,
    fat: 4,
    prepTime: '10 mins',
    difficulty: 'Easy',
    sodium: '75mg',
    sugar: '9g',
    tags: ['High Fiber', 'Cholesterol Care', 'Vegetarian'],
    ingredients: [
      '1/2 cup Steel-cut Rolled Oats',
      '3/4 cup Non-fat Greek Yogurt',
      '1/4 cup Mixed Berries (Raspberries & Strawberries)',
      '1 tsp Raw Honey',
      'Pinch of Cinnamon'
    ],
    instructions: [
      'Cook rolled oats in water or skim milk according to package instructions, let cool slightly.',
      'In a glass jar, layer cooked oats, Greek yogurt, and berries.',
      'Drizzle raw honey and sprinkle cinnamon over the top.',
      'Serve chilled or pack for a healthy grab-and-go meal.'
    ]
  }
];

export const medicalServices = {
  // 1. Simulating AI Plate Portions Generator
  generatePlatePlan: async (conditions, dietPreference) => {
    await delay(1200); // 1.2s mock network latency
    
    // Custom proportions based on conditions
    let protein = 30;
    let carbs = 40;
    let veggies = 30;
    let description = 'Standard Balanced Plate configuration optimized for general nutrition fitness.';
    let recommendations = [
      'Prioritize complex whole structures over processed grains.',
      'Drink 1 glass of mineral water 30 minutes before eating.'
    ];

    if (conditions.includes('diabetes')) {
      protein = 30;
      carbs = 20; // low carbs percentage
      veggies = 50; // high non-starchy veggies
      description = 'Diabetic Glycemic Balance configuration. Carbohydrates restricted to low-GI, non-starchy veggies maximized.';
      recommendations = [
        'Avoid simple sugars, white rice, and normal flour.',
        'Pair complex carbs with fiber and proteins to avoid blood sugar spikes.'
      ];
    } else if (conditions.includes('hypertension')) {
      protein = 35;
      carbs = 35;
      veggies = 30;
      description = 'DASH Cardiac Wellness configuration. Low sodium items blended with higher calcium and potassium inputs.';
      recommendations = [
        'Eliminate table salts; substitute with citrus lemon or fresh herbs.',
        'Load leafy greens and dark root veggies for potassium buffering.'
      ];
    } else if (conditions.includes('hyperlipidemia') || conditions.includes('obesity')) {
      protein = 40;
      carbs = 35;
      veggies = 25;
      description = 'Low-Saturated Fat & Cardio Guard configuration. Focuses on lean proteins and healthy HDL fats.';
      recommendations = [
        'Limit animal fats, dairy butter, and high fatty red cuts.',
        'Integrate olive oil, avocado slices, and salmon omega-3 fatty acids.'
      ];
    }

    // Custom meal plate recommendations
    const recommendedMeals = [
      {
        category: 'Breakfast Option',
        name: conditions.includes('diabetes') ? 'Tofu Scramble with Spinach' : 'Egg White Avocado Toast',
        calories: conditions.includes('diabetes') ? 220 : 320,
        macros: `P: ${conditions.includes('diabetes') ? '18g' : '22g'} | C: ${conditions.includes('diabetes') ? '8g' : '24g'} | F: ${conditions.includes('diabetes') ? '12g' : '12g'}`
      },
      {
        category: 'Lunch Option',
        name: conditions.includes('hypertension') ? 'Salt-Free Lemon Cod & Asparagus' : 'Grilled Salmon over Quinoa Salad',
        calories: conditions.includes('hypertension') ? 310 : 490,
        macros: `P: 35g | C: 20g | F: 8g`
      },
      {
        category: 'Dinner Option',
        name: conditions.includes('hyperlipidemia') ? 'Skinless Turkey breast over Mixed Cauliflower' : 'Poached Chicken Breast & Steamed Cauliflower Rice',
        calories: 340,
        macros: `P: 42g | C: 12g | F: 6g`
      }
    ];

    return {
      protein,
      carbs,
      veggies,
      description,
      recommendations,
      recommendedMeals
    };
  },

  // 2. Simulating Food Health and Safety Checker (Axios Simulation)
  checkFoodItem: async (foodName, conditions = []) => {
    await delay(1000); // 1.0s mock network latency
    const normalized = foodName.toLowerCase().trim();

    if (!normalized) {
      throw new Error('Food item name cannot be empty');
    }

    // Safety checks logic based on common medical queries
    const foodDatabase = {
      banana: {
        safety: 'Excellent',
        notes: 'High in potassium (approx 350mg), which helps lower blood pressure. Ideal for Hypertension.',
        cautionFor: ['severe kidney disease (CKD)']
      },
      salt: {
        safety: 'Caution',
        notes: 'Extremely high sodium content. Immediately spikes blood pressure. Restrict to under 1500mg daily.',
        cautionFor: ['hypertension', 'kidney disease']
      },
      grapefruit: {
        safety: 'Warning',
        notes: 'Contains compounds that inhibit CYP3A4 enzymes. Interferes dangerously with statins (cholesterol pills) and certain blood pressure meds.',
        cautionFor: ['hyperlipidemia', 'hypertension']
      },
      spinach: {
        safety: 'Excellent',
        notes: 'Loaded with iron, fiber, and potassium. Great for healthy vasculature and heart care.',
        cautionFor: ['kidney stones (oxalate)']
      },
      potato: {
        safety: 'Moderate',
        notes: 'High glycemic index; quickly breaks down into glucose. Portion carefully if managing diabetes.',
        cautionFor: ['diabetes']
      },
      salmon: {
        safety: 'Excellent',
        notes: 'Excellent source of Omega-3 heart-healthy fats. Low saturated fats, helpful to cholesterol profiles.',
        cautionFor: []
      },
      bacon: {
        safety: 'Caution',
        notes: 'Very high in saturated fats and sodium preservatives. Contributes to arterial plaques.',
        cautionFor: ['hyperlipidemia', 'hypertension', 'obesity']
      },
      bread: {
        safety: 'Moderate',
        notes: 'White bread spikes glycemic response. Choose 100% whole grain sprouted organic wheat wrappers.',
        cautionFor: ['diabetes']
      }
    };

    // Find match or match substring
    let matchKey = Object.keys(foodDatabase).find(k => normalized.includes(k));
    
    if (matchKey) {
      const foodInfo = foodDatabase[matchKey];
      // Check if user has condition matching cautions
      const triggeredConditions = conditions.filter(c => foodInfo.cautionFor.includes(c));
      
      let finalSafety = foodInfo.safety;
      let reason = foodInfo.notes;

      if (triggeredConditions.length > 0) {
        if (foodInfo.safety === 'Excellent' || foodInfo.safety === 'Moderate') {
          finalSafety = 'Moderate';
          reason = `Caution advised: ${foodInfo.notes} Note specific risks for users with: ${triggeredConditions.join(', ')}.`;
        } else if (foodInfo.safety === 'Caution') {
          finalSafety = 'Warning';
          reason = `High Risk Warning: ${foodInfo.notes} Strongly contraindicated for: ${triggeredConditions.join(', ')}.`;
        }
      }

      return {
        food: foodName,
        safetyStatus: finalSafety,
        description: reason,
        sodium: matchKey === 'salt' ? '2300mg/tsp' : matchKey === 'bacon' ? '380mg/slice' : 'low',
        sugar: matchKey === 'potato' ? 'medium' : 'low',
        matched: true
      };
    }

    // Default response for foods not in mock database
    // Suggest general assessment based on user conditions
    let hasAlert = conditions.length > 0;
    return {
      food: foodName,
      safetyStatus: hasAlert ? 'Moderate' : 'Safe',
      description: hasAlert 
        ? `We did not locate clinical tests for '${foodName}'. Inspect local sodium/sugar levels against your active conditions: ${conditions.join(', ')}.`
        : `Simulated healthy assessment: '${foodName}' is likely safe in moderation. Consult your primary nutritionist for full laboratory testing.`,
      sodium: 'unknown',
      sugar: 'unknown',
      matched: false
    };
  },

  // 3. Simulating Recipe Explorer Listings
  getRecipes: async (tagFilter = '') => {
    await delay(800); // 0.8s mock networking latency
    if (!tagFilter) return MOCK_RECIPES;
    return MOCK_RECIPES.filter(recipe => 
      recipe.tags.some(tag => tag.toLowerCase().includes(tagFilter.toLowerCase()))
    );
  }
};

import React, { useState, useEffect } from 'react';
import { User, Activity, AlertCircle, Save, Check, Heart, Phone, Shield, Utensils, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getProfile, updateProfile as updateProfileAPI } from '../api/auth';

const Profile = () => {
  const { targets } = useApp();
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    age: '',
    gender: 'Male',
    height: '',
    weight: '',
    targetWeight: '',
    activityLevel: 'Moderate',
    dietaryPreference: 'Standard Balanced',
    bloodGroup: 'O+',
    emergencyContact: '',
    allergies: '',
    foodPreferences: '',
    medical_conditions: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState(null);

  // Fetch profile on mount
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getProfile();
      setProfile(data);
      setFormData({
        full_name: data.full_name || '',
        email: data.email || '',
        age: data.age || '',
        gender: data.gender || 'Male',
        height: data.height || '',
        weight: data.weight || '',
        targetWeight: data.targetWeight || data.weight || '',
        activityLevel: data.activity_level || 'Moderate',
        dietaryPreference: data.diet_preference || 'Standard Balanced',
        bloodGroup: data.blood_group || 'O+',
        emergencyContact: data.emergencyContact || '',
        allergies: data.allergies || '',
        foodPreferences: data.food_preferences || '',
        medical_conditions: data.medical_conditions || [],
      });
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const updateData = {
        full_name: formData.full_name,
        age: formData.age ? parseInt(formData.age, 10) : null,
        gender: formData.gender,
        height: formData.height ? parseInt(formData.height, 10) : null,
        weight: formData.weight ? parseInt(formData.weight, 10) : null,
        blood_group: formData.bloodGroup,
        allergies: formData.allergies,
        diet_preference: formData.dietaryPreference,
        food_preferences: formData.foodPreferences,
        activity_level: formData.activityLevel,
        medical_conditions: formData.medical_conditions,
      };
      
      const updated = await updateProfileAPI(updateData);
      setProfile(updated);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleConditionChange = (cond) => {
    setFormData(prev => {
      const active = prev.medical_conditions.includes(cond);
      return {
        ...prev,
        medical_conditions: active 
          ? prev.medical_conditions.filter(c => c !== cond) 
          : [...prev.medical_conditions, cond]
      };
    });
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 px-1">
        <div className="glass-panel p-6 rounded-3xl">
          <div className="h-8 w-48 skeleton-shimmer rounded mb-2"></div>
          <div className="h-4 w-64 skeleton-shimmer rounded"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-64 w-full skeleton-shimmer rounded-3xl"></div>
          <div className="h-64 w-full md:col-span-2 skeleton-shimmer rounded-3xl"></div>
        </div>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 px-1">
        <div className="glass-panel p-8 rounded-3xl">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-rose-100 dark:bg-rose-950/30">
              <AlertCircle className="w-6 h-6 text-rose-500" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">
                Unable to Load Profile
              </h3>
              <p className="text-slate-500 dark:text-slate-400">{error}</p>
              <button
                onClick={fetchProfile}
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
    <div className="max-w-4xl mx-auto space-y-6 px-1">
      {/* Save Success Alert */}
      {saveSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-555/30 text-emerald-800 dark:text-emerald-350 flex items-center justify-between animate-fade-in shadow-sm">
          <div className="flex items-center gap-2">
            <Check className="w-5 h-5 text-emerald-555" />
            <span className="text-xs font-semibold">Profile updated successfully! Changes saved to database.</span>
          </div>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-555/30 text-rose-800 dark:text-rose-350 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          <span className="text-xs font-semibold">{error}</span>
        </div>
      )}

      {/* Primary configuration container */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Column BMR Info */}
        <div className="glass-panel p-6 rounded-3xl md:col-span-1 h-fit space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-16 h-16 rounded-3xl bg-rose-600/10 text-rose-605 border border-rose-200/50 flex items-center justify-center font-bold text-xl">
              {formData.full_name.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-100">{formData.full_name}</h3>
              <p className="text-xs text-slate-400 capitalize">{formData.gender} • {formData.age || 0} yrs old</p>
            </div>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-3 text-xs">
            <h4 className="font-extrabold text-[10px] uppercase text-slate-400 tracking-wider">Dynamic BMR Splits</h4>
            
            <div className="flex justify-between py-1 border-b border-slate-50 dark:border-slate-900">
              <span className="text-slate-500">BMI</span>
              <span className="font-bold text-slate-700 dark:text-slate-200">
                {((formData.weight / ((formData.height / 100) ** 2)) || 0).toFixed(1)}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50 dark:border-slate-900">
              <span className="text-slate-500">Target Calories</span>
              <span className="font-bold text-slate-700 dark:text-slate-200">{targets.calories} kcal</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50 dark:border-slate-900">
              <span className="text-slate-500">Protein Target</span>
              <span className="font-bold text-slate-700 dark:text-slate-200">{targets.protein}g</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50 dark:border-slate-900">
              <span className="text-slate-500">Carbohydrate limit</span>
              <span className="font-bold text-slate-700 dark:text-slate-200">{targets.carbs}g</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Lipid/Fat limit</span>
              <span className="font-bold text-slate-700 dark:text-slate-200">{targets.fat}g</span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-rose-50/50 dark:bg-rose-955/10 border border-rose-100 dark:border-rose-950/40 text-[11px] text-rose-800 dark:text-rose-400 leading-normal flex gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>Target weights adjust BMR calorie requirements using standard Mifflin-St Jeor multipliers.</span>
          </div>
        </div>

        {/* Right Column Form Editor */}
        <div className="glass-panel p-6 rounded-3xl md:col-span-2">
          <div className="pb-4 border-b border-slate-100 dark:border-slate-800 mb-6 flex items-center justify-between">
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">Health Configuration Panel</h3>
            <User className="w-5 h-5 text-rose-550" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Core user credentials */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-505 dark:text-slate-400">Full Name</label>
                <input
                  type="text"
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-90a/50 focus:ring-1 focus:ring-rose-505 text-sm"
                  value={formData.full_name}
                  onChange={(e) => setFormData(p => ({ ...p, full_name: e.target.value }))}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-505 dark:text-slate-400">Age</label>
                <input
                  type="number"
                  required
                  min="1"
                  max="120"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-90a/50 focus:ring-1 focus:ring-rose-505 text-sm"
                  value={formData.age}
                  onChange={(e) => setFormData(p => ({ ...p, age: e.target.value }))}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-505 dark:text-slate-400">Gender</label>
                <select
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-90a/50 text-sm text-slate-700 dark:text-slate-300"
                  value={formData.gender}
                  onChange={(e) => setFormData(p => ({ ...p, gender: e.target.value }))}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-505 dark:text-slate-405">Activity Level</label>
                <select
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-90a/50 text-sm text-slate-700 dark:text-slate-350"
                  value={formData.activityLevel}
                  onChange={(e) => setFormData(p => ({ ...p, activityLevel: e.target.value }))}
                >
                  <option value="Sedentary">Sedentary (No Exercise)</option>
                  <option value="Light">Light (1-2 Days/Wk)</option>
                  <option value="Moderate">Moderate (3-5 Days/Wk)</option>
                  <option value="Active">Active (Athletic)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-505 dark:text-slate-405">Current Weight (kg)</label>
                <input
                  type="number"
                  required
                  min="20"
                  max="300"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-90a/50 focus:ring-1 focus:ring-rose-505 text-sm"
                  value={formData.weight}
                  onChange={(e) => setFormData(p => ({ ...p, weight: e.target.value }))}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-505 dark:text-slate-405">Target Weight (kg)</label>
                <input
                  type="number"
                  required
                  min="20"
                  max="300"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-90a/50 focus:ring-1 focus:ring-rose-505 text-sm"
                  value={formData.targetWeight}
                  onChange={(e) => setFormData(p => ({ ...p, targetWeight: e.target.value }))}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-505 dark:text-slate-405">Height (cm)</label>
                <input
                  type="number"
                  required
                  min="100"
                  max="250"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-90a/50 focus:ring-1 focus:ring-rose-505 text-sm"
                  value={formData.height}
                  onChange={(e) => setFormData(p => ({ ...p, height: e.target.value }))}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-505 dark:text-slate-405">Dietary Target Mode</label>
                <select
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-90a/50 text-sm text-slate-700 dark:text-slate-350"
                  value={formData.dietaryPreference}
                  onChange={(e) => setFormData(p => ({ ...p, dietaryPreference: e.target.value }))}
                >
                  <option value="Standard Balanced">Standard Balanced</option>
                  <option value="Low Sodium">Low Sodium (DASH Plan)</option>
                  <option value="Low Glycemic">Low Glycemic (Keto/Low Carb)</option>
                  <option value="High Protein">High Lean Protein Boost</option>
                </select>
              </div>

            </div>

            {/* Medical Exclusions blocks */}
            <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest flex items-center gap-1">
                  <Activity className="w-4 h-4 text-rose-505" />
                  Medical Condition Exclusions
                </h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Select metabolic diagnoses to restrict daily target parameters automatically.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {[
                  { keys: 'diabetes', title: 'Diabetes Mellitus', desc: 'Alerts simple sugars & enforces high fiber plate splits.' },
                  { keys: 'hypertension', title: 'Hypertension (High BP)', desc: 'Caps sodium limits & filters high salt elements.' },
                  { keys: 'hyperlipidemia', title: 'Hyperlipidemia', desc: 'Restricts saturated trans-fats, alerts greasy products.' },
                  { keys: 'obesity', title: 'Obesity Management', desc: 'Applies moderate calorie deficits for steady lipid drops.' },
                ].map((item) => {
                  const active = formData.medical_conditions.includes(item.keys);
                  return (
                    <button
                      key={item.keys}
                      type="button"
                      onClick={() => handleConditionChange(item.keys)}
                      className={`text-left p-3.5 rounded-2xl border transition-all flex flex-col justify-between gap-1
                        ${active
                          ? 'bg-rose-600/5 dark:bg-rose-955/10 border-rose-550/40 text-rose-900 dark:text-rose-400'
                          : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-805/30'
                        }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="font-bold text-xs">{item.title}</span>
                        <input
                          type="checkbox"
                          checked={active}
                          readOnly
                          className="rounded text-rose-600 focus:ring-rose-500 w-4 h-4 pointer-events-none"
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5 leading-normal">
                        {item.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Additional Health Information */}
            <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest flex items-center gap-1">
                  <Heart className="w-4 h-4 text-rose-505" />
                  Additional Health Information
                </h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Blood group, emergency contact, and dietary restrictions.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-505 dark:text-slate-400 flex items-center gap-1">
                    <Heart className="w-3 h-3" /> Blood Group
                  </label>
                  <select
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-90a/50 text-sm text-slate-700 dark:text-slate-300"
                    value={formData.bloodGroup}
                    onChange={(e) => setFormData(p => ({ ...p, bloodGroup: e.target.value }))}
                  >
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-505 dark:text-slate-400 flex items-center gap-1">
                    <Phone className="w-3 h-3" /> Emergency Contact
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. +1-555-123-4567"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-90a/50 focus:ring-1 focus:ring-rose-505 text-sm"
                    value={formData.emergencyContact}
                    onChange={(e) => setFormData(p => ({ ...p, emergencyContact: e.target.value }))}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-505 dark:text-slate-400 flex items-center gap-1">
                    <Shield className="w-3 h-3" /> Allergies
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Peanuts, Shellfish, Dairy"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-90a/50 focus:ring-1 focus:ring-rose-505 text-sm"
                    value={formData.allergies}
                    onChange={(e) => setFormData(p => ({ ...p, allergies: e.target.value }))}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-505 dark:text-slate-400 flex items-center gap-1">
                    <Utensils className="w-3 h-3" /> Food Preferences
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Vegetarian, Vegan, Gluten-free"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-90a/50 focus:ring-1 focus:ring-rose-505 text-sm"
                    value={formData.foodPreferences}
                    onChange={(e) => setFormData(p => ({ ...p, foodPreferences: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            {/* Form actions */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-650/15 transition-all flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {saving ? 'Saving...' : 'Save Patient Credentials'}
              </button>
            </div>

          </form>
        </div>

      </div>
    </div>
  );
};

export default Profile;
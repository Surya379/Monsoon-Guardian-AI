/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Utensils,
  Plus,
  Coins,
  Droplet,
  ShoppingBag,
  Sparkles,
  AlertTriangle,
  Flame,
  ChevronRight,
  ClipboardList,
  Printer,
  BookOpen
} from 'lucide-react';
import { formatCurrency } from '../utils/helpers';

interface MealPlannerProps {
  language?: string;
}

interface Meal {
  mealType: string;
  recipeName: string;
  prepTimeText: string;
  cookingTimeText: string;
  instructions: string[];
  ingredientsUsed: string[];
  estimatedCostInr: number;
  monsoonSafetyBenefits: string;
}

interface MealPlanResponse {
  dayTitle: string;
  dietaryPreference: string;
  totalEstimatedCostInr: number;
  waterSafetyNotes: string;
  meals: Meal[];
  shoppingList: { item: string; quantity: string; estimatedPrice: number }[];
  tips: string[];
}

export function MealPlanner({ language = 'English' }: MealPlannerProps) {
  // Form states
  const [dietaryPreference, setDietaryPreference] = useState('Vegetarian');
  const [cuisineLeaning, setCuisineLeaning] = useState('Indian');
  const [householdSize, setHouseholdSize] = useState(3);
  const [selectedTags, setSelectedTags] = useState<string[]>([
    'Busy day (low cook time)',
    'Leftover ingredients to use up'
  ]);
  const [kitchenInventory, setKitchenInventory] = useState('half a cabbage, curd, eggs');
  const [budgetInr, setBudgetInr] = useState(500);

  // Interaction states
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<MealPlanResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const contextTagsOptions = [
    'Busy day (low cook time)',
    'Leftover ingredients to use up',
    'No Electricity / Power Cut',
    'Single-pot cooking (easy clean)',
    'Warm & Immune Boosting',
    'Gas Conservation'
  ];

  const handleTagToggle = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleGeneratePlan = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const payload = {
      dietaryPreference,
      cuisineLeaning,
      householdSize,
      contextTags: selectedTags,
      kitchenInventory,
      budgetInr,
      language
    };

    try {
      const res = await fetch('/api/meal-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error('Meal planner API returned an error.');
      }

      const data = await res.json();
      setPlan(data);
    } catch (err) {
      console.error(err);
      setErrorMsg('Could not fetch personalized meal plan. Operating under local emergency parameters instead.');
      
      // Fallback response for offline robustness
      const mockPlan: MealPlanResponse = {
        dayTitle: 'Monsoon Comfort and High-Fiber Emergency Diet',
        dietaryPreference: dietaryPreference,
        totalEstimatedCostInr: Math.min(budgetInr, 380),
        waterSafetyNotes: 'Avoid standard municipal tap water. Ensure all cooking water is brought to a rolling boil for a minimum of 5 continuous minutes to destroy bacterial pathogens.',
        meals: [
          {
            mealType: 'Breakfast',
            recipeName: 'Warm Curd-Rice & Boiled Eggs combo',
            prepTimeText: '5 mins',
            cookingTimeText: '10 mins',
            instructions: [
              'Boil eggs for 9 minutes using clean filtered water.',
              'Mix pre-cooled curd with soft boiled rice, adding a pinch of salt and ginger powder for digestive relief.'
            ],
            ingredientsUsed: ['curd', 'eggs', 'rice'],
            estimatedCostInr: 95,
            monsoonSafetyBenefits: 'High protein content, easy digestible fats, minimal cooking required under low gas pressure.'
          },
          {
            mealType: 'Lunch',
            recipeName: 'Steamed Spiced Cabbage Foogath',
            prepTimeText: '10 mins',
            cookingTimeText: '15 mins',
            instructions: [
              'Thoroughly wash and finely slice the cabbage. Heat a tiny spoonful of oil.',
              'Toss sliced cabbage, mustard seeds, and turmeric. Cover and steam in its own moisture.'
            ],
            ingredientsUsed: ['half a cabbage', 'turmeric'],
            estimatedCostInr: 120,
            monsoonSafetyBenefits: 'High in vitamins, cooked thoroughly at high temperatures to ensure zero bacterial contamination.'
          },
          {
            mealType: 'Dinner',
            recipeName: 'Single-Pot Curd Curry (Kadhi) & Steamed Rice',
            prepTimeText: '10 mins',
            cookingTimeText: '20 mins',
            instructions: [
              'Whisk curd with a pinch of chickpea flour (besan) or cornstarch if available, and turmeric.',
              'Simmer on a low flame with crushed ginger and garlic until fully boiled to form a delicious Kadhi. Serve piping hot over boiled rice.'
            ],
            ingredientsUsed: ['curd', 'turmeric'],
            estimatedCostInr: 110,
            monsoonSafetyBenefits: 'Piping hot liquid meal helps soothe the throat, boosts stomach acidity to fend off water pathogens.'
          },
          {
            mealType: 'Snack',
            recipeName: 'Immune Boosting Ginger-Turmeric Infused Tea',
            prepTimeText: '2 mins',
            cookingTimeText: '5 mins',
            instructions: [
              'Boil water, add freshly crushed ginger root, a pinch of turmeric, and loose tea leaves.',
              'Let infuse for 5 minutes. Filter and drink warm.'
            ],
            ingredientsUsed: ['water', 'ginger', 'turmeric'],
            estimatedCostInr: 15,
            monsoonSafetyBenefits: 'Strong antibacterial properties, clears congestion, encourages optimal hydration.'
          }
        ],
        shoppingList: [
          { item: 'Fresh local ginger root', quantity: '100g', estimatedPrice: 30 },
          { item: 'Clean drinking water can', quantity: '10 Liters', estimatedPrice: 80 },
          { item: 'High-grade turmeric powder packet', quantity: '100g', estimatedPrice: 40 }
        ],
        tips: [
          'Wash all vegetables in mild saltwater or vinegar solution before slicing to strip potential monsoon pathogens.',
          'Always keep cooked meals covered with airtight lids to prevent fly infestation.',
          'Avoid consuming leftover curd if left unrefrigerated during power outages for more than 4 hours.'
        ]
      };
      setPlan(mockPlan);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto py-2">
      {/* Visual Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-cyan-500/10 pb-5 gap-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold font-display tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-cyan-300 to-indigo-300 flex items-center gap-2">
            <Utensils className="w-6 h-6 text-teal-400" />
            <span>Monsoon Kitchen & Emergency Meal Planner</span>
          </h2>
          <p className="text-xs text-cyan-400/80 leading-relaxed max-w-2xl">
            Prepare warm, pathogen-safe, nutrient-dense meals customized to your current kitchen stock, household size, and budget during storm disruptions.
          </p>
        </div>

        {plan && (
          <button
            onClick={() => setPlan(null)}
            className="text-xs font-bold text-teal-400 bg-teal-500/10 hover:bg-teal-500/20 px-4 py-2 rounded-xl border border-teal-500/20 cursor-pointer transition"
          >
            Create New Plan
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!plan && !loading && (
          <motion.form
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            onSubmit={handleGeneratePlan}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-indigo-950/40 border border-cyan-500/15 p-6 rounded-2xl backdrop-blur-md relative"
          >
            {/* Left side inputs */}
            <div className="space-y-5">
              {/* Dietary Preference & Cuisine */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider block">Dietary Preference</label>
                  <select
                    value={dietaryPreference}
                    onChange={(e) => setDietaryPreference(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-teal-500 transition cursor-pointer"
                  >
                    <option value="Vegetarian">Vegetarian</option>
                    <option value="Non-Vegetarian">Non-Vegetarian</option>
                    <option value="Vegan">Vegan</option>
                    <option value="Eggetarian">Eggetarian</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider block">Cuisine Leaning</label>
                  <input
                    type="text"
                    value={cuisineLeaning}
                    onChange={(e) => setCuisineLeaning(e.target.value)}
                    placeholder="e.g. Indian, South Indian"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-teal-500 transition"
                    required
                  />
                </div>
              </div>

              {/* Household Size & Budget */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider block">Household Size (people)</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={householdSize}
                    onChange={(e) => setHouseholdSize(Math.max(1, Number(e.target.value)))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-teal-500 transition"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider block flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5 text-teal-400" />
                    <span>Budget Allocation (INR)</span>
                  </label>
                  <input
                    type="number"
                    min={100}
                    max={10000}
                    step={50}
                    value={budgetInr}
                    onChange={(e) => setBudgetInr(Math.max(100, Number(e.target.value)))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-teal-500 transition"
                    required
                  />
                </div>
              </div>

              {/* Current Kitchen Inventory */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider block flex items-center gap-1">
                  <ClipboardList className="w-3.5 h-3.5 text-teal-400" />
                  <span>Available Kitchen Inventory</span>
                </label>
                <textarea
                  value={kitchenInventory}
                  onChange={(e) => setKitchenInventory(e.target.value)}
                  placeholder="e.g. half a cabbage, curd, eggs, rice, wheat flour, spices"
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-3 text-xs text-slate-200 focus:outline-none focus:border-teal-500 transition leading-relaxed resize-none"
                  required
                />
                <span className="text-[10px] text-slate-500 block">List whatever leftovers, grains, or raw goods you have currently on shelves.</span>
              </div>
            </div>

            {/* Right side constraints & submit */}
            <div className="space-y-5 flex flex-col justify-between">
              {/* Context Tags Selection */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider block">Context & Cooking Constraints</label>
                <div className="flex flex-wrap gap-2 pt-1">
                  {contextTagsOptions.map((tag) => {
                    const isSelected = selectedTags.includes(tag);
                    return (
                      <button
                        type="button"
                        key={tag}
                        onClick={() => handleTagToggle(tag)}
                        aria-pressed={isSelected}
                        className={`px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition-all border flex items-center gap-1 ${
                          isSelected
                            ? 'bg-teal-500/15 border-teal-500/35 text-teal-300 font-bold'
                            : 'bg-slate-950/60 border-slate-850 text-slate-400 hover:text-slate-200 hover:border-slate-750'
                        }`}
                      >
                        {isSelected && <Plus className="w-3 h-3 text-teal-400 rotate-45 shrink-0" />}
                        <span>{tag}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submit Action */}
              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full py-3.5 bg-gradient-to-r from-teal-500 via-cyan-500 to-indigo-500 text-slate-950 font-bold rounded-xl shadow-lg hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2 text-xs"
                >
                  <Sparkles className="w-4 h-4 text-slate-950 fill-slate-950 animate-pulse" />
                  <span>Generate Full Day&apos;s Meal Plan</span>
                </button>
                <span className="text-[10px] text-center text-slate-500 mt-2 block">
                  Gemini AI analyzes chemical food preservation risks, low-fuel recipes, and water filtration safety.
                </span>
              </div>
            </div>
          </motion.form>
        )}

        {/* LOADING SKELETON TIP LOOPER */}
        {loading && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="p-12 text-center bg-indigo-950/35 border border-cyan-500/10 rounded-2xl flex flex-col items-center justify-center space-y-6"
          >
            {/* Spinning Indicator */}
            <div className="relative w-16 h-16 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-teal-500/15" />
              <div className="absolute inset-0 rounded-full border-4 border-t-teal-400 animate-spin" />
              <Utensils className="w-6 h-6 text-teal-400 animate-pulse" />
            </div>

            <div className="space-y-2">
              <span className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider animate-pulse block">
                Assembling Warm Monsoon Nutrition Matrix
              </span>
              <p className="text-sm text-slate-200 font-medium">
                Sourcing immune-enhancing spices and mapping sanitary preparation timelines...
              </p>
            </div>

            <div className="max-w-md p-4 bg-slate-950/65 border border-slate-900 rounded-xl text-[11px] text-slate-400 leading-relaxed text-left space-y-1.5">
              <span className="font-bold text-amber-400 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Monsoon Health Fact:</span>
              </span>
              <span>
                Under high humidity, bacteria propagate up to 400% faster. Generating plans with rich boiling parameters, safe curd stabilization, and garlic/ginger immunity cores to fend off waterborne pathogens.
              </span>
            </div>
          </motion.div>
        )}

        {/* COMPLETE MEAL PLAN DASHBOARD */}
        {plan && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Success notification if error happened but we gracefully degraded */}
            {errorMsg && (
              <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-400 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Day Title & Top Stats Banner */}
            <div className="p-6 bg-gradient-to-r from-teal-950/40 via-cyan-950/40 to-indigo-950/40 border border-cyan-500/15 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-teal-400 uppercase tracking-widest block">AI Custom Nutrition Matrix</span>
                <h3 className="text-lg sm:text-xl font-bold text-slate-100 font-display">{plan.dayTitle}</h3>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                  <span>Dietary: <strong className="text-teal-300">{plan.dietaryPreference}</strong></span>
                  <span>•</span>
                  <span>Size: <strong className="text-slate-200">{householdSize} members</strong></span>
                </div>
              </div>

              <div className="text-right flex md:flex-col items-baseline md:items-end justify-between w-full md:w-auto border-t md:border-t-0 border-slate-900 pt-3 md:pt-0 gap-2">
                <div>
                  <span className="block text-[10px] text-slate-500 uppercase font-mono">Estimated Day Cost</span>
                  <span className="block text-2xl font-mono font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-cyan-300">
                    {formatCurrency(plan.totalEstimatedCostInr)}
                  </span>
                </div>
                <div className="text-[10px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-bold uppercase font-mono">
                  Within ₹{budgetInr} Budget
                </div>
              </div>
            </div>

            {/* Critical Water Warning */}
            <div className="p-5 bg-rose-500/5 border border-rose-500/15 rounded-2xl flex gap-3.5 items-start">
              <Droplet className="w-5.5 h-5.5 text-rose-400 shrink-0 mt-0.5 animate-bounce" />
              <div className="space-y-1 text-xs">
                <h4 className="font-bold text-rose-400 uppercase tracking-wide">Critical Monsoon Hydration Safety Protocol</h4>
                <p className="text-slate-300 leading-relaxed font-medium">{plan.waterSafetyNotes}</p>
              </div>
            </div>

            {/* Meals Cards Grid */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5 pl-1">
                <BookOpen className="w-4 h-4 text-teal-400" />
                <span>Step-by-Step Chronological Emergency Meals</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {plan.meals.map((meal, idx) => (
                  <div
                    key={idx}
                    className="p-5 bg-indigo-950/20 border border-slate-850 hover:border-cyan-500/20 rounded-2xl space-y-4 transition-all duration-300 flex flex-col justify-between"
                  >
                    <div className="space-y-3.5">
                      {/* Card Header */}
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-1 text-[10px] font-bold uppercase font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/15 rounded-lg">
                          {meal.mealType}
                        </span>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono">
                          <span>Prep: {meal.prepTimeText}</span>
                          <span>•</span>
                          <span>Cook: {meal.cookingTimeText}</span>
                        </div>
                      </div>

                      {/* Recipe Title & Benefits */}
                      <div className="space-y-1">
                        <h5 className="text-sm font-bold text-slate-100">{meal.recipeName}</h5>
                        <p className="text-[11px] text-teal-300 bg-teal-500/5 border border-teal-500/10 px-2 py-1 rounded-md flex items-center gap-1">
                          <Flame className="w-3 h-3 text-teal-400 animate-pulse shrink-0" />
                          <span>{meal.monsoonSafetyBenefits}</span>
                        </p>
                      </div>

                      {/* Used Inventory items */}
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">Kitchen Ingredients Utilized:</span>
                        <div className="flex flex-wrap gap-1">
                          {meal.ingredientsUsed.map((ing, i) => (
                            <span key={i} className="text-[10px] bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded text-slate-300">
                              {ing}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Instructions */}
                      <div className="space-y-2 pt-1 border-t border-slate-900">
                        <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">Preparation Instructions:</span>
                        <ol className="space-y-2 text-xs text-slate-350 list-decimal pl-4 leading-relaxed">
                          {meal.instructions.map((inst, i) => (
                            <li key={i}>{inst}</li>
                          ))}
                        </ol>
                      </div>
                    </div>

                    {/* Cost Indicator */}
                    <div className="flex items-center justify-between border-t border-slate-900 pt-3 text-[10px] font-mono text-slate-500">
                      <span>Proportional Cost:</span>
                      <span className="font-bold text-slate-300">{formatCurrency(meal.estimatedCostInr)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shopping List & Preservation Tips Bento */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              {/* Shopping List */}
              <div className="p-6 bg-indigo-950/15 border border-slate-850 rounded-2xl space-y-4">
                <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4 text-cyan-400" />
                  <span>Required Supplementary Purchases</span>
                </h4>

                <div className="space-y-3">
                  {plan.shoppingList.map((shop, i) => (
                    <div key={i} className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl flex items-center justify-between text-xs">
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-200 block">{shop.item}</span>
                        <span className="text-[10px] text-slate-500 block">Quantity: {shop.quantity}</span>
                      </div>
                      <span className="font-mono font-bold text-teal-400">{formatCurrency(shop.estimatedPrice)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Storm Kitchen Safety Tips */}
              <div className="p-6 bg-indigo-950/15 border border-slate-850 rounded-2xl space-y-4">
                <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                  <ClipboardList className="w-4 h-4 text-cyan-400" />
                  <span>Sanitary Food Preservation & Safety Rules</span>
                </h4>

                <div className="space-y-3 text-xs leading-relaxed">
                  {plan.tips.map((tip, i) => (
                    <div key={i} className="flex gap-2.5 items-start pl-2 border-l-2 border-teal-500/25">
                      <ChevronRight className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
                      <p className="text-slate-350">{tip}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Controls banner */}
            <div className="p-4 bg-slate-950 border border-slate-900 rounded-2xl flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-500">Need a hard copy or export for offline kitchen usage?</span>
              <button
                onClick={handlePrint}
                aria-label="Print Meal Plan PDF for offline reference"
                className="px-4 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-xl cursor-pointer transition flex items-center gap-1.5 font-semibold"
              >
                <Printer className="w-3.5 h-3.5 text-cyan-400" />
                <span>Print Meal Plan PDF</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

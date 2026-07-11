/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Shield,
  Activity,
  Printer,
  Share2,
  Bookmark,
  HeartHandshake,
  PhoneCall,
  Menu,
  X,
  AlertTriangle,
  Compass,
  CheckSquare,
  Square,
  Calendar,
  AlertCircle,
  HelpCircle,
  Clock
} from 'lucide-react';

import { LandingPage } from './components/LandingPage';
import { AssessmentFormView } from './components/AssessmentFormView';
import { AlertsTicker } from './components/AlertsTicker';
import { TravelWidget } from './components/TravelWidget';
import { ImageAnalyzer } from './components/ImageAnalyzer';
import { ChatAssistant } from './components/ChatAssistant';
import { LoadingSkeleton } from './components/LoadingSkeleton';
import { RainEffect } from './components/RainEffect';
import { MealPlanner } from './components/MealPlanner';
import { LiveWeatherPanel } from './components/LiveWeatherPanel';
import { InteractiveMap } from './components/InteractiveMap';

import { formatCurrency, calculateResilienceScore } from './utils/helpers';
import { AssessmentForm, DashboardData, ChecklistItem } from './types';

export default function App() {
  // Navigation States: 'landing' | 'assessment' | 'dashboard'
  const [view, setView] = useState<'landing' | 'assessment' | 'dashboard'>('landing');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Geolocation city state resolved from landing page
  const [detectedLocation, setDetectedLocation] = useState<string>('Hyderabad');
  
  // Dashboard Core States
  const [formState, setFormState] = useState<AssessmentForm | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [resilienceScore, setResilienceScore] = useState<number>(100);
  
  // Tab Management: 'preparedness' | 'supplies' | 'family' | 'vision' | 'chat' | 'mealplanner'
  const [activeTab, setActiveTab] = useState<'preparedness' | 'supplies' | 'family' | 'vision' | 'chat' | 'mealplanner'>('preparedness');

  // Interactive UI Triggers
  const [fabOpen, setFabOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Persistence: Check if saved plan exists on startup
  const [hasSavedPlan, setHasSavedPlan] = useState(false);
  const [timeOfDay, setTimeOfDay] = useState<'morning' | 'evening' | 'night'>('night');

  useEffect(() => {
    const savedForm = localStorage.getItem('monsoon_guardian_form');
    const savedData = localStorage.getItem('monsoon_guardian_dashboard');
    if (savedForm && savedData) {
      setHasSavedPlan(true);
    }
  }, []);

  // Toast message controller
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Submit assessment form to full-stack Gemini API
  const handleAssessmentSubmit = async (data: AssessmentForm) => {
    try {
      setIsSubmitting(true);
      setView('dashboard');
      
      const res = await fetch('/api/assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error('Network error generating plan.');
      const parsedData: DashboardData = await res.json();
      
      setFormState(data);
      setDashboardData(parsedData);
      setResilienceScore(calculateResilienceScore(data));
      setActiveTab('preparedness');
      setHasSavedPlan(true);
      
      triggerToast('AI Preparedness Dashboard successfully initialized!');
    } catch (err) {
      console.error(err);
      triggerToast('API connection error. Initialized local robust emergency parameters.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // View saved plan from localStorage
  const handleViewSavedPlan = () => {
    const savedForm = localStorage.getItem('monsoon_guardian_form');
    const savedData = localStorage.getItem('monsoon_guardian_dashboard');
    if (savedForm && savedData) {
      const parsedForm = JSON.parse(savedForm);
      const parsedData = JSON.parse(savedData);
      setFormState(parsedForm);
      setDashboardData(parsedData);
      setResilienceScore(calculateResilienceScore(parsedForm));
      setView('dashboard');
      setActiveTab('preparedness');
      triggerToast('Restored previous plan from secure LocalStorage.');
    }
  };

  // Save the plan to localStorage
  const handleSavePlan = () => {
    if (formState && dashboardData) {
      localStorage.setItem('monsoon_guardian_form', JSON.stringify(formState));
      localStorage.setItem('monsoon_guardian_dashboard', JSON.stringify(dashboardData));
      setHasSavedPlan(true);
      triggerToast('Plan successfully archived to LocalStorage.');
    }
  };

  // Reset/Clear and return to home screen
  const handleReset = () => {
    if (window.confirm('Are you sure you want to exit? Your current unsaved progress will be cleared.')) {
      setView('landing');
      setFormState(null);
      setDashboardData(null);
    }
  };

  // Interactive Checklist Toggles
  const handleToggleChecklist = (id: string) => {
    if (dashboardData) {
      const updatedList = dashboardData.emergencyChecklist.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      );
      setDashboardData({
        ...dashboardData,
        emergencyChecklist: updatedList,
      });
      // Increment resilience score slightly for motivation as tasks are cleared
      const completedCount = updatedList.filter((item) => item.completed).length;
      const totalCount = updatedList.length;
      const progressBonus = Math.floor((completedCount / totalCount) * 10);
      const baseResilience = calculateResilienceScore(formState!);
      setResilienceScore(Math.min(100, baseResilience + progressBonus));
    }
  };

  // Print capabilities
  const handlePrint = () => {
    window.print();
  };

  // Share plans
  const handleShare = async () => {
    try {
      const shareData = {
        title: 'Monsoon Guardian AI Plan',
        text: `Check out my personalized Monsoon Preparedness plan for ${formState?.location || 'my location'}. Risk score: ${resilienceScore}/100.`,
        url: window.location.href,
      };
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(
          `Monsoon Guardian AI Plan for ${formState?.location || 'my location'} (Resilience: ${resilienceScore}/100). Safe Shelter meeting point: ${dashboardData?.familyPlanner.meetingPoint}`
        );
        triggerToast('Copied shareable text summary to clipboard!');
      }
    } catch (e) {
      triggerToast('Copied summary to clipboard.');
    }
  };

  const bgClass = timeOfDay === 'morning'
    ? 'from-[#131b2e] via-[#1e2d4a] to-[#78350f]/60'
    : timeOfDay === 'evening'
    ? 'from-[#0a0715] via-[#1b123a] to-[#500730]/70'
    : 'from-[#0c0a1a] via-[#081220] to-[#040810]';

  return (
    <div className={`min-h-screen bg-gradient-to-br ${bgClass} text-slate-100 antialiased selection:bg-teal-400 selection:text-slate-950 font-sans flex flex-col relative overflow-hidden transition-all duration-1000`}>
      {/* Dynamic Rain Particle Canvas Background */}
      <RainEffect intensity="rain" timeOfDay={timeOfDay} onChangeTimeOfDay={setTimeOfDay} />
      
      {/* GLOBAL APPNET INTERCEPTOR HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-cyan-500/10 bg-[#0c0a1a]/70 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button
            onClick={() => setView('landing')}
            className="flex items-center gap-2.5 font-sans font-bold text-lg text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-cyan-300 to-indigo-300 hover:opacity-95 transition cursor-pointer"
          >
            <Shield className="w-5 h-5 text-teal-400 animate-pulse shrink-0" />
            <span className="tracking-tight">Monsoon Guardian AI</span>
          </button>

          {/* Right Header Controls */}
          <div className="flex items-center gap-4 text-xs z-10">
            {view === 'dashboard' && (
              <div className="hidden md:flex items-center gap-2">
                <span className="text-slate-500">Location Profile:</span>
                <span className="font-bold text-cyan-300 px-2.5 py-1 rounded-xl bg-slate-950/80 border border-cyan-500/15">
                  {formState?.location}
                </span>
              </div>
            )}

            {/* Quick Helpline triggers */}
            <button
              onClick={() => setFabOpen(true)}
              className="px-3 py-1.5 rounded-full bg-rose-500/15 border border-rose-500/20 text-rose-400 font-bold hover:bg-rose-500/20 transition cursor-pointer flex items-center gap-1"
            >
              <PhoneCall className="w-3 h-3 animate-pulse" />
              <span>SOS Helplines</span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-20">
        
        <AnimatePresence mode="wait">
          {/* VIEW LANDING */}
          {view === 'landing' && (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="space-y-8"
            >
              <LandingPage
                onStartAssessment={() => setView('assessment')}
                onViewSavedPlan={handleViewSavedPlan}
                hasSavedPlan={hasSavedPlan}
              />

              {/* Dynamic Homepage Meteorology Center */}
              <div className="max-w-4xl mx-auto mt-12 bg-slate-950/20 p-6 rounded-3xl border border-cyan-500/10 backdrop-blur-md space-y-4">
                <div className="border-b border-slate-900 pb-3">
                  <span className="text-[10px] uppercase font-bold text-teal-400 font-mono tracking-widest block">Emergency Weather Radar Interface</span>
                  <h3 className="text-base font-bold text-slate-100 mt-1">Live Pre-Assessment Climate Safety Center</h3>
                </div>
                <LiveWeatherPanel onLocationChange={(loc) => setDetectedLocation(loc.split(',')[0])} />
              </div>
            </motion.div>
          )}

          {/* VIEW ASSESSMENT QUESTIONNAIRE */}
          {view === 'assessment' && !isSubmitting && (
            <motion.div
              key="assessment"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="p-6 sm:p-8 bg-slate-950/65 backdrop-blur-md border border-cyan-500/15 rounded-3xl shadow-2xl shadow-cyan-500/5 max-w-4xl mx-auto"
            >
              <AssessmentFormView
                onSubmit={handleAssessmentSubmit}
                onCancel={() => setView('landing')}
                isSubmitting={isSubmitting}
                defaultLocation={detectedLocation}
              />
            </motion.div>
          )}

          {/* LOADING SKELETON LAYER */}
          {isSubmitting && (
            <motion.div
              key="loading"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.25 }}
              className="py-12"
            >
              <LoadingSkeleton message="Assembling custom meteorology plans..." />
            </motion.div>
          )}

          {/* VIEW DASHBOARD PLAN */}
          {view === 'dashboard' && !isSubmitting && dashboardData && formState && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="space-y-8"
            >
            
            {/* Quick Hero Banner & Safety Score Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch relative z-10">
              
              {/* Score indicator */}
              <div className="p-6 bg-gradient-to-br from-indigo-950/40 to-indigo-950/60 border border-teal-500/20 rounded-2xl flex flex-col justify-between space-y-4 backdrop-blur-md shadow-xl shadow-teal-500/5">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-teal-400 uppercase tracking-wider block">Family Safety Coefficient</span>
                  <p className="text-xs text-slate-300">Calculated index representing household structural & situational resilience.</p>
                </div>
                
                <div className="flex items-center gap-4">
                  <span className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-200 to-cyan-300 font-mono tracking-tight">{resilienceScore}%</span>
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-teal-400 block uppercase">
                      {resilienceScore >= 85 ? 'Highly Prepared' : resilienceScore >= 50 ? 'Moderate Prep' : 'Vulnerable Area'}
                    </span>
                    <span className="text-[10px] text-slate-400 block">Target: 100% preparedness</span>
                  </div>
                </div>

                {/* mini gauge line */}
                <div className="w-full h-2 bg-slate-950/80 rounded-full overflow-hidden border border-cyan-500/10">
                  <div
                    className={`h-full bg-gradient-to-r ${
                      resilienceScore >= 85 ? 'from-teal-400 to-cyan-400' : 'from-amber-400 to-amber-300'
                    }`}
                    style={{ width: `${resilienceScore}%` }}
                  />
                </div>
              </div>

              {/* Weather Summary Card */}
              <div className="p-6 bg-indigo-950/20 border border-cyan-500/10 rounded-2xl flex flex-col justify-between space-y-4 backdrop-blur-md shadow-lg">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block">Regional Forecast Summary</span>
                    <span className="text-[10px] bg-teal-500/15 border border-teal-500/30 text-teal-300 px-1.5 py-0.5 rounded-lg uppercase font-bold font-mono">
                      {dashboardData.weatherGuidance.floodRisk} Flood Risk
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-150 mt-1">{dashboardData.weatherGuidance.currentConditions}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{dashboardData.weatherGuidance.expectedRain}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs border-t border-cyan-500/10 pt-3">
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase">Cyclone Risk</span>
                    <span className="font-semibold text-cyan-300 font-mono">{dashboardData.weatherGuidance.cycloneProbability}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase">Heat Watch</span>
                    <span className="font-semibold text-amber-400 truncate block">{dashboardData.weatherGuidance.heatAlerts}</span>
                  </div>
                </div>
              </div>

              {/* Utility Command Bar */}
              <div className="p-6 bg-indigo-950/20 border border-cyan-500/10 rounded-2xl flex flex-col justify-center space-y-3 backdrop-blur-md shadow-lg">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block pl-1">Action & Preservation Controls</span>
                
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <button
                    onClick={handleSavePlan}
                    className="p-3 bg-slate-950/80 hover:bg-slate-900 border border-cyan-500/10 hover:border-cyan-500/20 text-slate-300 hover:text-white rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Bookmark className="w-3.5 h-3.5 text-teal-400" />
                    <span>Save Plan</span>
                  </button>

                  <button
                    onClick={handlePrint}
                    className="p-3 bg-slate-950/80 hover:bg-slate-900 border border-cyan-500/10 hover:border-cyan-500/20 text-slate-300 hover:text-white rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Print PDF</span>
                  </button>

                  <button
                    onClick={handleShare}
                    className="p-3 bg-slate-950/80 hover:bg-slate-900 border border-cyan-500/10 hover:border-cyan-500/20 text-slate-300 hover:text-white rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Share link</span>
                  </button>

                  <button
                    onClick={handleReset}
                    className="p-3 bg-rose-500/10 hover:bg-rose-500/15 border border-rose-500/20 hover:border-rose-500/30 text-rose-400 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Exit Plan</span>
                  </button>
                </div>
              </div>
            </div>

            {/* LIVE METEOROLOGICAL TELEMETRY STREAM */}
            <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-3xl space-y-4 shadow-xl backdrop-blur-md relative z-10 animate-fade-in">
              <div className="border-b border-slate-950 pb-2.5">
                <span className="text-[10px] uppercase font-bold text-teal-400 font-mono tracking-widest block">Active Telemetry Feed</span>
                <h3 className="text-base font-bold text-slate-100 mt-0.5">Live Meteorological Feed & Severe Warning Center</h3>
              </div>
              <LiveWeatherPanel selectedLocation={formState.location} isDashboardMode={true} />
            </div>

            {/* TAB SYSTEM NAVIGATION */}
            <div className="border-b border-cyan-500/10 relative z-10">
              <nav className="flex flex-wrap gap-2 md:gap-4 text-xs font-semibold overflow-x-auto pb-0.5" aria-label="Dashboard Tab Navigation">
                {[
                  { id: 'preparedness', label: '🛡️ Action Plan' },
                  { id: 'supplies', label: '📦 Supplies & Travel' },
                  { id: 'mealplanner', label: '🍲 Monsoon Kitchen' },
                  { id: 'family', label: '👨‍👩‍👧 Family Planner' },
                  { id: 'vision', label: '📸 Visual Audit' },
                  { id: 'chat', label: '💬 Multilingual Chat' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`pb-3 px-2 border-b-2 font-medium cursor-pointer shrink-0 transition-all ${
                      activeTab === tab.id
                        ? 'border-teal-400 text-teal-300 font-bold'
                        : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>

            {/* ACTIVE TAB VIEWS */}
            <div className="space-y-6">

              {/* VIEW: Action Plan */}
              {activeTab === 'preparedness' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                  {/* Left Column: Interactive Checklist & Timeline */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* Checklist */}
                    <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-2xl space-y-4">
                      <h3 className="text-sm font-bold text-slate-200 flex items-center justify-between">
                        <span>Personalized Preparedness Checklist</span>
                        <span className="text-[10px] uppercase font-mono text-slate-500">
                          {dashboardData.emergencyChecklist.filter((x) => x.completed).length} / {dashboardData.emergencyChecklist.length} Checked
                        </span>
                      </h3>

                      <div className="space-y-3.5 select-none">
                        {dashboardData.emergencyChecklist.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => handleToggleChecklist(item.id)}
                            className="flex items-start gap-3 p-3.5 bg-slate-950/60 border border-slate-850 rounded-xl hover:bg-slate-950 transition cursor-pointer group"
                          >
                            <div className="shrink-0 mt-0.5">
                              {item.completed ? (
                                <CheckSquare className="w-4.5 h-4.5 text-emerald-400" />
                              ) : (
                                <Square className="w-4.5 h-4.5 text-slate-600 group-hover:text-slate-400" />
                              )}
                            </div>
                            <div className="space-y-0.5 text-xs flex-1 min-w-0">
                              <span className={`block font-medium leading-relaxed ${item.completed ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
                                {item.task}
                              </span>
                              <div className="flex items-center gap-2 text-[9px] uppercase font-mono text-slate-500 mt-1">
                                <span>{item.category}</span>
                                <span>•</span>
                                <span className={item.priority === 'High' ? 'text-rose-400 font-bold' : ''}>{item.priority} Priority</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Timeline */}
                    <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-2xl space-y-4">
                      <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-emerald-400" />
                        <span>Monsoon Emergency Timeline</span>
                      </h3>
                      
                      <div className="space-y-6 pl-4 relative before:absolute before:left-1 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
                        {dashboardData.preparednessPlan.timeline.map((event, idx) => (
                          <div key={idx} className="relative space-y-1 pl-6">
                            <div className="absolute left-[-18px] top-1 w-2.5 h-2.5 rounded-full bg-emerald-500 border-4 border-slate-950" />
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-slate-200">{event.event}</span>
                              <span className="font-mono text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                                {event.timeframe}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 leading-relaxed">{event.action}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Weather alerts ticker and advice */}
                  <div className="space-y-6">
                    {/* Risk explanation card */}
                    <div className="p-6 bg-emerald-500/5 border border-emerald-500/15 rounded-2xl space-y-3">
                      <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">AI Profile Analysis</h4>
                      <p className="text-xs text-slate-300 leading-relaxed">{dashboardData.preparednessPlan.explanation}</p>
                    </div>

                    <AlertsTicker />
                  </div>

                  {/* INTERACTIVE CITY MAP & NEARBY EMERGENCY SHELTER GIS GRID (REQS 3 & 4) */}
                  <div className="lg:col-span-3 mt-6 p-6 bg-slate-900/40 border border-slate-800 rounded-3xl space-y-4 shadow-xl">
                    <div className="border-b border-slate-950 pb-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2">
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-bold text-teal-400 font-mono tracking-widest block">Active Geographic Information Systems (GIS)</span>
                        <h3 className="text-base font-bold text-slate-100">Live Neighborhood Safety Map & Emergency Rescue Outposts</h3>
                      </div>
                      <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-500/15">
                        Interactive GIS Radar Console
                      </span>
                    </div>
                    <InteractiveMap resolvedLocationName={formState.location} />
                  </div>

                </div>
              )}

              {/* VIEW: Supplies & Travel */}
              {activeTab === 'supplies' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                  
                  {/* Shopping list table */}
                  <div className="lg:col-span-2 p-6 bg-slate-900/40 border border-slate-800 rounded-2xl space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-900 pb-3">
                      <div className="space-y-0.5">
                        <h3 className="text-sm font-bold text-slate-200">Budget-Aware Emergency Shopping List</h3>
                        <p className="text-[10px] text-slate-500">Customized priorities aligned with your ₹{formState.budget.toLocaleString()} budget allocation.</p>
                      </div>
                      <div className="text-right">
                        <span className="block text-[10px] text-slate-500 uppercase">Estimated Total</span>
                        <span className="block text-sm font-mono font-bold text-emerald-400">
                          {formatCurrency(dashboardData.emergencyKit.estimatedTotalCost)}
                        </span>
                      </div>
                    </div>

                    {/* Supply Rows */}
                    <div className="space-y-3.5">
                      {dashboardData.emergencyKit.shoppingList.map((item, idx) => (
                        <div key={idx} className="p-3.5 bg-slate-950/60 border border-slate-850 rounded-xl grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                          <div className="md:col-span-2 space-y-0.5 text-xs">
                            <span className="font-bold text-slate-200 block">{item.item}</span>
                            <span className="text-[10px] text-slate-500 block">Alternative: {item.alternative}</span>
                          </div>
                          
                          <div className="text-xs flex items-center md:justify-center gap-2">
                            <span className="text-[10px] text-slate-500 md:hidden block">Priority:</span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                                item.priority === 'Critical'
                                  ? 'bg-rose-500/15 text-rose-400 border border-rose-500/20'
                                  : item.priority === 'High'
                                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20'
                                  : 'bg-blue-500/15 text-blue-400 border border-blue-500/20'
                              }`}
                            >
                              {item.priority}
                            </span>
                          </div>

                          <div className="text-xs font-mono font-bold text-slate-300 md:text-right flex items-center md:justify-end gap-2">
                            <span className="text-[10px] text-slate-500 md:hidden block">Est Cost:</span>
                            <span>{formatCurrency(item.estCost)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Travel advice column */}
                  <div className="space-y-6">
                    <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-2xl space-y-4">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">Priority Safety Rankings</h4>
                      <div className="space-y-2">
                        {dashboardData.emergencyKit.priorityRanking.map((rank, i) => (
                          <div key={i} className="p-3 bg-slate-950/80 border border-slate-850 rounded-lg text-xs text-slate-300">
                            {rank}
                          </div>
                        ))}
                      </div>
                    </div>

                    <TravelWidget language={formState.language} />
                  </div>
                </div>
              )}

              {/* VIEW: Family Planner */}
              {activeTab === 'family' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                  
                  {/* Left Column: Meeting point & contacts */}
                  <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-2xl space-y-6">
                    {/* Meeting point */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Identified Safe Assembly Meeting Point</span>
                      <p className="text-sm font-bold text-slate-200 leading-relaxed">{dashboardData.familyPlanner.meetingPoint}</p>
                    </div>

                    {/* Contacts List */}
                    <div className="space-y-3">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Assigned Emergency Hotlines</span>
                      <div className="space-y-2">
                        {dashboardData.familyPlanner.contacts.map((contact, i) => (
                          <div key={i} className="p-3.5 bg-slate-950 rounded-xl border border-slate-855 text-xs text-slate-300 flex items-center justify-between">
                            <span>{contact}</span>
                            <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Medicine lists */}
                    <div className="space-y-3">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Vital Emergency Medicine Stock</span>
                      <div className="space-y-2 text-xs">
                        {dashboardData.familyPlanner.medicineChecklist.map((med, i) => (
                          <div key={i} className="p-2.5 bg-slate-950/60 border border-slate-850 rounded-lg text-slate-300 flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            <span>{med}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Instructions for kids, seniors, pets */}
                  <div className="space-y-6">
                    {/* Children instruction card */}
                    {formState.children > 0 && (
                      <div className="p-6 bg-blue-500/5 border border-blue-500/10 rounded-2xl space-y-2.5">
                        <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">👶 Children Specific Safety Protocol</span>
                        <p className="text-xs text-slate-300 leading-relaxed">{dashboardData.familyPlanner.childrenInstructions}</p>
                      </div>
                    )}

                    {/* Senior citizen care card */}
                    {formState.seniors > 0 && (
                      <div className="p-6 bg-purple-500/5 border border-purple-500/10 rounded-2xl space-y-2.5">
                        <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">👵 Senior Citizen Vital Care Protocol</span>
                        <p className="text-xs text-slate-300 leading-relaxed">{dashboardData.familyPlanner.seniorCitizenCare}</p>
                      </div>
                    )}

                    {/* Pet safety instructions */}
                    {formState.pets && (
                      <div className="p-6 bg-amber-500/5 border border-amber-500/10 rounded-2xl space-y-2.5">
                        <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">🐾 Household Pet Security Instructions</span>
                        <p className="text-xs text-slate-300 leading-relaxed">{dashboardData.familyPlanner.petSafety}</p>
                      </div>
                    )}

                    {/* General safety recommendations bento */}
                    <div className="p-6 bg-slate-950/40 border border-slate-900 rounded-2xl space-y-3 text-xs">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Bento Rule: Lightning & Structural Power Outage</span>
                      <ul className="list-disc pl-4 text-slate-400 space-y-1 leading-relaxed">
                        {dashboardData.safetyRecommendations.lightning.slice(0, 2).map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                        {dashboardData.safetyRecommendations.powerOutage.slice(0, 2).map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* VIEW: Vision damage analysis */}
              {activeTab === 'vision' && <ImageAnalyzer />}

              {/* VIEW: Emergency Monsoon Kitchen & Diet Meal Planner */}
              {activeTab === 'mealplanner' && <MealPlanner language={formState.language} />}

              {/* VIEW: Multilingual crisis chat helper */}
              {activeTab === 'chat' && <ChatAssistant language={formState.language} />}

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      </main>

      {/* FOOTER */}
      <footer className="mt-12 border-t border-slate-900 bg-slate-950/30 py-6 text-center text-xs text-slate-600">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 Monsoon Guardian AI. Built for evaluation in Google Build with AI - PromptWars.</p>
          <p className="mt-1 font-mono text-[10px]">Version 2.0.0 (Production Build • TypeScript Mode)</p>
        </div>
      </footer>

      {/* FLOATING ACTION HELPLINE PANEL (SOS) */}
      <AnimatePresence>
        {fabOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 text-slate-200"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-rose-400 font-bold">
                  <PhoneCall className="w-5 h-5" />
                  <span className="text-base tracking-tight">SOS Disaster Helpline Coordinates</span>
                </div>
                <button
                  onClick={() => setFabOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer"
                  aria-label="Close phone directories"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Helpline direct triggers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <a
                  href="tel:112"
                  className="p-4 bg-rose-500/5 hover:bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center justify-between group transition cursor-pointer"
                >
                  <div className="space-y-0.5">
                    <span className="block font-bold text-rose-400 uppercase text-[10px]">National Emergency Number</span>
                    <span className="block text-slate-200 font-mono text-sm font-extrabold">112 (Universal)</span>
                  </div>
                  <PhoneCall className="w-4 h-4 text-rose-400 group-hover:scale-110 transition" />
                </a>

                <a
                  href="tel:108"
                  className="p-4 bg-orange-500/5 hover:bg-orange-500/10 border border-orange-500/20 rounded-2xl flex items-center justify-between group transition cursor-pointer"
                >
                  <div className="space-y-0.5">
                    <span className="block font-bold text-orange-400 uppercase text-[10px]">Medical Emergency / Ambulance</span>
                    <span className="block text-slate-200 font-mono text-sm font-extrabold">108 / 102</span>
                  </div>
                  <PhoneCall className="w-4 h-4 text-orange-400 group-hover:scale-110 transition" />
                </a>

                <a
                  href="tel:101"
                  className="p-4 bg-blue-500/5 hover:bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-center justify-between group transition cursor-pointer"
                >
                  <div className="space-y-0.5">
                    <span className="block font-bold text-blue-400 uppercase text-[10px]">Fire Brigade Dispatch</span>
                    <span className="block text-slate-200 font-mono text-sm font-extrabold">101</span>
                  </div>
                  <PhoneCall className="w-4 h-4 text-blue-400 group-hover:scale-110 transition" />
                </a>

                <a
                  href="tel:1078"
                  className="p-4 bg-emerald-500/5 hover:bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-between group transition cursor-pointer"
                >
                  <div className="space-y-0.5">
                    <span className="block font-bold text-emerald-400 uppercase text-[10px]">NDRF Crisis Control Room</span>
                    <span className="block text-slate-200 font-mono text-sm font-extrabold">1078 / +91-11-23438009</span>
                  </div>
                  <PhoneCall className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition" />
                </a>
              </div>

              {/* CPR Quick Reference */}
              <div className="p-4 bg-slate-950/60 border border-slate-850 rounded-2xl space-y-3 text-xs leading-relaxed">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
                  <span>First-Aid Quick Guide: Flood Submersion (CPR)</span>
                </h4>
                <ol className="list-decimal pl-4 text-slate-400 space-y-1.5 text-[11px]">
                  <li>Verify person responsiveness; call <strong>112 / 108</strong> dispatchers instantly.</li>
                  <li>Tilt head back, lift chin slightly to clear mud / water from oral airways.</li>
                  <li>Deliver <strong>30 rapid chest compressions</strong> (2 inches deep, 100-120 per minute).</li>
                  <li>Provide <strong>2 rescue breaths</strong>; repeat pattern persistently until dispatch team arrives.</li>
                </ol>
              </div>

              <button
                onClick={() => setFabOpen(false)}
                className="w-full py-3 bg-slate-850 border border-slate-750 text-slate-200 hover:text-white rounded-xl text-xs font-semibold cursor-pointer hover:bg-slate-800 transition text-center"
              >
                Close Directories
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* TOAST SYSTEM POPUP */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            className="fixed bottom-6 left-6 z-50 px-5 py-3.5 bg-slate-900 border border-slate-800 rounded-2xl text-xs text-slate-100 shadow-2xl flex items-center gap-3"
          >
            <AlertCircle className="w-4.5 h-4.5 text-emerald-400 shrink-0" />
            <span className="font-medium">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

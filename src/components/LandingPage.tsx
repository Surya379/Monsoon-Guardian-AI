/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Shield, CloudRain, AlertTriangle, MessageSquare, Camera, Compass, HeartHandshake } from 'lucide-react';

interface LandingPageProps {
  onStartAssessment: () => void;
  onViewSavedPlan: () => void;
  hasSavedPlan: boolean;
}

export function LandingPage({ onStartAssessment, onViewSavedPlan, hasSavedPlan }: LandingPageProps) {
  return (
    <div className="space-y-12 max-w-4xl mx-auto py-6 relative z-10">
      {/* Hero Header */}
      <div className="text-center space-y-6 pt-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-teal-500/10 border border-teal-500/25 text-teal-300 text-sm font-medium mb-2 shadow-sm backdrop-blur-md"
        >
          <Shield className="w-4 h-4 text-teal-400 animate-pulse" />
          <span>Active Monsoon Preparedness System</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-100 to-slate-200 font-sans"
        >
          Monsoon Guardian AI
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed"
        >
          Your AI-powered emergency companion before, during, and after monsoon disasters. Receive personalized, weather-aware plans and vision-based hazard detection.
        </motion.p>

        {/* Buttons section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
        >
          <button
            onClick={onStartAssessment}
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-teal-400 via-cyan-400 to-indigo-500 text-slate-950 font-bold rounded-2xl shadow-xl hover:from-teal-300 hover:via-cyan-300 hover:to-indigo-400 transition-all duration-300 transform hover:-translate-y-0.5 focus:ring-2 focus:ring-teal-400 cursor-pointer flex items-center justify-center gap-2.5 border border-cyan-400/20"
          >
            <Compass className="w-5 h-5 text-slate-950" />
            <span>Start Free AI Assessment</span>
          </button>

          {hasSavedPlan && (
            <button
              onClick={onViewSavedPlan}
              className="w-full sm:w-auto px-8 py-4 bg-[#0a0f1d]/80 border border-cyan-500/15 text-slate-200 hover:text-white hover:bg-[#101931] hover:border-cyan-500/30 font-semibold rounded-2xl shadow-lg backdrop-blur-md transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Shield className="w-5 h-5 text-teal-400" />
              <span>View Last Saved Plan</span>
            </button>
          )}
        </motion.div>
      </div>

      {/* Quick Dashboard Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Weather-Aware', val: 'Realtime Analysis', color: 'text-cyan-300' },
          { label: 'Multilingual AI', val: '6 Regional Languages', color: 'text-indigo-300' },
          { label: 'Forensic Audit', val: 'Image Damage AI', color: 'text-teal-300' },
          { label: 'Preparedness', val: 'Custom Checklist', color: 'text-cyan-300' }
        ].map((stat, i) => (
          <div key={i} className="p-4 rounded-2xl bg-[#080d1a]/50 backdrop-blur-md border border-cyan-500/15 text-center shadow-lg hover:border-cyan-500/30 transition duration-300">
            <span className="block text-xs font-mono text-slate-450 uppercase tracking-wider">{stat.label}</span>
            <span className={`block text-sm font-semibold mt-1 ${stat.color}`}>{stat.val}</span>
          </div>
        ))}
      </div>

      {/* Feature Bento Grid */}
      <div className="space-y-4">
        <h2 className="text-xl font-medium text-slate-200 tracking-tight pl-1">Key Emergency Capabilities</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Feature 1 */}
          <div className="p-6 bg-gradient-to-br from-indigo-950/20 via-[#0a0f1a]/60 to-indigo-950/10 backdrop-blur-md rounded-2xl border border-cyan-500/15 hover:border-cyan-500/35 transition-all duration-300 shadow-lg hover:shadow-cyan-500/5 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/25">
              <CloudRain className="w-5 h-5 text-cyan-300" />
            </div>
            <h3 className="text-base font-semibold text-slate-100">Weather-Aware Guidance</h3>
            <p className="text-sm text-slate-350 leading-relaxed">
              Analyzes real-time cyclone probability, severe rainfall risk, and power outage hazards, offering immediate local recommendations.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="p-6 bg-gradient-to-br from-indigo-950/20 via-[#0a0f1a]/60 to-indigo-950/10 backdrop-blur-md rounded-2xl border border-cyan-500/15 hover:border-cyan-500/35 transition-all duration-300 shadow-lg hover:shadow-cyan-500/5 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/25">
              <Camera className="w-5 h-5 text-indigo-300" />
            </div>
            <h3 className="text-base font-semibold text-slate-100">Image Damage Assessment</h3>
            <p className="text-sm text-slate-355 leading-relaxed">
              Snap a picture or submit an image to scan for blocked roads, dangerous fallen trees, flood depths, and electrical hazards.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="p-6 bg-gradient-to-br from-indigo-950/20 via-[#0a0f1a]/60 to-indigo-950/10 backdrop-blur-md rounded-2xl border border-cyan-500/15 hover:border-cyan-500/35 transition-all duration-300 shadow-lg hover:shadow-cyan-500/5 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 flex items-center justify-center border border-teal-500/25">
              <MessageSquare className="w-5 h-5 text-teal-300" />
            </div>
            <h3 className="text-base font-semibold text-slate-100">Multilingual Crisis Assistant</h3>
            <p className="text-sm text-slate-355 leading-relaxed">
              Full translations for English, Hindi, Telugu, Tamil, Kannada, and Malayalam. Converse with AI to retrieve immediate evacuation guidelines.
            </p>
          </div>
        </div>
      </div>

      {/* Safety Banner */}
      <div className="p-6 rounded-2xl bg-amber-500/5 backdrop-blur-md border border-amber-500/15 flex gap-4 items-start shadow-md shadow-amber-500/2">
        <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-sm font-semibold text-amber-400">Provisional Advisory Disclaimer</h4>
          <p className="text-xs text-slate-350 leading-relaxed">
            This solution leverages state-of-the-art Google Gemini 3.5 models. AI-generated preparedness materials should serve as a supplementary reference. Always comply first with local civil defense, fire department, and municipal hazard authorities.
          </p>
        </div>
      </div>
    </div>
  );
}

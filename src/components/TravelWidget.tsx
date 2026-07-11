/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { TravelAdvisory } from '../types';
import { Compass, ShieldAlert, Navigation, HelpCircle, RefreshCw } from 'lucide-react';

interface TravelWidgetProps {
  language: string;
}

export function TravelWidget({ language }: TravelWidgetProps) {
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState('');
  const [transport, setTransport] = useState('Four-wheeler');
  const [loading, setLoading] = useState(false);
  const [advisory, setAdvisory] = useState<TravelAdvisory | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) return;

    try {
      setLoading(true);
      const res = await fetch('/api/travel-advisory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination,
          date,
          modeOfTransport: transport,
          language,
        }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setAdvisory(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-2xl space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
          <Navigation className="w-4 h-4" />
          <span>Interactive Travel Safety Advisor</span>
        </h3>
        <p className="text-xs text-slate-400">
          Enter destination coordinates below to analyze route delays, water logging risk, alternative safe corridors, and vehicle guidelines with Gemini.
        </p>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-1">
            <label className="block text-[11px] font-medium text-slate-400" htmlFor="travel-destination">
              Destination City / Hub
            </label>
            <input
              id="travel-destination"
              type="text"
              required
              placeholder="e.g. Bandra East, Mumbai"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-medium text-slate-400" htmlFor="travel-date">
              Expected Date of Commute
            </label>
            <input
              id="travel-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-medium text-slate-400" htmlFor="travel-transport">
              Transport Medium
            </label>
            <select
              id="travel-transport"
              value={transport}
              onChange={(e) => setTransport(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none"
            >
              <option value="Two-wheeler">Two-wheeler</option>
              <option value="Four-wheeler">Four-wheeler</option>
              <option value="Public Transit">Public Transit</option>
              <option value="Walking">Walking</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading || !destination}
            className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold rounded-lg text-xs hover:opacity-95 active:scale-95 transition disabled:opacity-50 cursor-pointer h-9 flex items-center justify-center gap-1"
          >
            {loading ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Compass className="w-3.5 h-3.5" />}
            <span>Get Advisory</span>
          </button>
        </form>
      </div>

      {advisory && (
        <div className="p-6 bg-slate-950/50 border border-slate-850 rounded-2xl grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          {/* Left panel: stats */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Route Threat Analysis</h4>
            
            {/* Risk score */}
            <div className="flex items-center justify-between p-4 bg-slate-900/60 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400">Calculated Route Hazard Index</span>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded uppercase ${
                  advisory.travelRisk === 'High'
                    ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    : advisory.travelRisk === 'Medium'
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                }`}
              >
                {advisory.travelRisk} Risk
              </span>
            </div>

            {/* Delay probability */}
            <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Severe Traffic & Waterlogging Interception Probability</span>
                <span className="font-mono font-bold text-emerald-400">{advisory.delayProbability}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400"
                  style={{ width: `${advisory.delayProbability}%` }}
                />
              </div>
            </div>

            {/* Alternative routes */}
            <div className="space-y-2">
              <h5 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider pl-1">Gemini Alternative Safety Corridors</h5>
              <div className="space-y-2">
                {advisory.alternativeRoutes.map((route, i) => (
                  <div key={i} className="p-3 bg-slate-900/40 border border-slate-850 rounded-lg text-xs text-slate-300 flex items-center gap-2">
                    <Navigation className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{route}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right panel: advices */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Critical Safety Advisory</h4>
            <div className="space-y-3">
              {advisory.safetyAdvice.map((advice, i) => (
                <div key={i} className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl text-xs text-slate-300 flex gap-3 items-start">
                  <ShieldAlert className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{advice}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

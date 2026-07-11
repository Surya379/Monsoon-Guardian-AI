/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DamageAssessment } from '../types';
import { Camera, AlertCircle, ShieldAlert, Sparkles, RefreshCw, Upload, Check } from 'lucide-react';

// Pre-defined severe weather reference scenarios for instant assessment demonstration
const REFERENCE_SCENARIOS = [
  {
    id: 'sc-1',
    name: 'Flooded Suburban Intersection',
    description: 'Submerged vehicle stuck in 2.5 feet of accumulated rainwater near an underpass.',
    mockBase64: 'placeholder_a',
    imageThumb: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=300&q=80',
    fullAnalysis: {
      riskScore: 85,
      floodDamage: 'Widespread commercial and residential water logging. Multiple vehicle engine chambers flooded.',
      blockedRoads: 'All lanes at the Sector 5 underpass completely impassable for standard and heavy vehicles.',
      waterLevel: 'Estimated water level 2.5 to 3.0 feet high, covering standard vehicle bumpers.',
      fallenTrees: 'No large tree obstructions visible, but floating debris and garbage bags clogging street inlets.',
      electricalHazards: 'Submerged street-level junction cabinets. Extreme warning: risk of local water electrification.',
      buildingDamage: 'Ground floor masonry experiencing direct waterlogging, mud ingress, and structural saturation.',
      immediateActions: [
        'Do not step into the water: there is high potential for municipal electrical leakage and open drain shafts.',
        'Abandon trapped vehicles immediately; escape to high-ground concrete sidewalks.',
        'Contact municipal rescue division immediately for water-extraction support.'
      ]
    }
  },
  {
    id: 'sc-2',
    name: 'Blocked Transit & Fallen Banyan Tree',
    description: 'A large tree collapse obstructing both lanes of a primary arterial road.',
    mockBase64: 'placeholder_b',
    imageThumb: 'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=300&q=80',
    fullAnalysis: {
      riskScore: 60,
      floodDamage: 'Slight pavement erosion around roots; secondary residential stormwater logging.',
      blockedRoads: 'Main city highway NH-9 completely blocked. All transport vehicles forced to make a 4km detour.',
      waterLevel: 'Localized pooling of 4 to 6 inches, which does not present severe water logging on its own.',
      fallenTrees: 'Massive 40-year old tree root system detached, leaning against overhead cable infrastructure.',
      electricalHazards: 'Overhead communication and low-voltage electric wires torn down by tree branches.',
      buildingDamage: 'Nearby apartment complex boundary wall crushed by tree crown weight.',
      immediateActions: [
        'Avoid contact with the fallen overhead wires; treat all conductors as active and hazardous.',
        'Do not attempt to chainsaw the branches independently: high-tension wires are mixed inside.',
        'Reroute travel plans via high-ground secondary highways.'
      ]
    }
  },
  {
    id: 'sc-3',
    name: 'Downed Grid Lines over Alley',
    description: 'Active overhead power cables snapped and hanging over a waterlogged residential alley.',
    mockBase64: 'placeholder_c',
    imageThumb: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=300&q=80',
    fullAnalysis: {
      riskScore: 95,
      floodDamage: 'Water accumulation of 6 inches across the narrow residential street.',
      blockedRoads: 'Pedestrian and two-wheeler access entirely suspended due to severe electrical risks.',
      waterLevel: 'Accumulation of 6 inches. Enough to act as an active conductor for electrical arcs.',
      fallenTrees: 'Small branches broken on the floor, but primary damage is electrical grid collapse.',
      electricalHazards: 'Severe high-voltage overhead lines snapped, hanging within 3 feet of the water surface. Active arc risk.',
      buildingDamage: 'No visible building collapse, but severe residential grid disruption.',
      immediateActions: [
        'EVACUATE THE STREET IMMEDIATELY. Do not approach within 30 feet of the downed lines.',
        'Shout to warning neighbors to stay inside their homes and avoid stepping onto wet patios.',
        'Report the location of the snapped wire directly to state electricity board urgent hotlines.'
      ]
    }
  }
];

export function ImageAnalyzer() {
  const [selectedScenario, setSelectedScenario] = useState<string>('');
  const [customImage, setCustomImage] = useState<string | null>(null);
  const [customMime, setCustomMime] = useState<string>('image/jpeg');
  const [loading, setLoading] = useState(false);
  const [assessment, setAssessment] = useState<DamageAssessment | null>(null);

  // Select a preset scenario
  const handleSelectScenario = (sc: typeof REFERENCE_SCENARIOS[0]) => {
    setSelectedScenario(sc.id);
    setCustomImage(null);
    setAssessment(sc.fullAnalysis as DamageAssessment);
  };

  // Upload an image file
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCustomMime(file.type);
    setSelectedScenario('');

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      setCustomImage(base64);
      setAssessment(null);
      // Automatically trigger analysis
      await analyzeCustomImage(base64, file.type);
    };
    reader.readAsDataURL(file);
  };

  const analyzeCustomImage = async (base64Data: string, mime: string) => {
    try {
      setLoading(true);
      const res = await fetch('/api/damage-assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64Data,
          mimeType: mime
        })
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setAssessment(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Selector intro */}
      <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-2xl space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
          <Camera className="w-4 h-4" />
          <span>Severe Weather Forensic Vision Audit</span>
        </h3>
        <p className="text-xs text-slate-400">
          Upload a live photo of storm blockages/flooding, or select one of our pre-packaged disaster reference scenarios below to run Gemini Forensic Vision Audit.
        </p>

        {/* Presets */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {REFERENCE_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              onClick={() => handleSelectScenario(sc)}
              aria-pressed={selectedScenario === sc.id}
              className={`p-3 rounded-xl border text-left flex items-center gap-3 transition cursor-pointer ${
                selectedScenario === sc.id
                  ? 'bg-emerald-500/10 border-emerald-500'
                  : 'bg-slate-950/60 border-slate-850 hover:border-slate-700'
              }`}
            >
              <img src={sc.imageThumb} alt={sc.name} className="w-12 h-12 object-cover rounded-lg shrink-0" />
              <div className="min-w-0">
                <span className="block text-xs font-semibold text-slate-200 truncate">{sc.name}</span>
                <span className="block text-[10px] text-slate-500 truncate">{sc.description}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Image Upload Area */}
        <div className="pt-2">
          <label className="relative flex flex-col items-center justify-center border border-dashed border-slate-850 rounded-xl p-6 bg-slate-950/40 hover:bg-slate-950/80 transition cursor-pointer group" htmlFor="image-file-upload">
            <input id="image-file-upload" type="file" accept="image/*" onChange={handleImageUpload} aria-label="Upload custom disaster image file" className="hidden" />
            <div className="flex flex-col items-center gap-2 text-center">
              <Upload className="w-5 h-5 text-slate-500 group-hover:text-emerald-400 transition" />
              <span className="text-xs font-medium text-slate-400 group-hover:text-slate-200 transition">
                {customImage ? 'Upload another picture' : 'Drag & drop or browse local emergency photo'}
              </span>
              <span className="text-[9px] text-slate-600">Supports JPEG, PNG up to 10MB</span>
            </div>
          </label>
        </div>
      </div>

      {loading && (
        <div className="p-12 text-center bg-slate-950/50 border border-slate-900 rounded-2xl flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-6 h-6 text-emerald-400 animate-spin" />
          <span className="text-xs text-slate-400">Gemini Vision Model compiling structural forensics...</span>
        </div>
      )}

      {/* Analysis Output Dashboard */}
      {assessment && !loading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
          {/* Risk gauge card */}
          <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-2xl flex flex-col items-center justify-center text-center space-y-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Observed Threat Index</span>
            <div className="relative w-36 h-36 flex items-center justify-center">
              {/* Simple visual gauge circle */}
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="72" cy="72" r="58" className="stroke-slate-800 fill-none" strokeWidth="10" />
                <circle
                  cx="72"
                  cy="72"
                  r="58"
                  className={`${
                    assessment.riskScore > 75
                      ? 'stroke-rose-500'
                      : assessment.riskScore > 40
                      ? 'stroke-amber-500'
                      : 'stroke-emerald-500'
                  } fill-none`}
                  strokeWidth="10"
                  strokeDasharray={`${2 * Math.PI * 58}`}
                  strokeDashoffset={`${2 * Math.PI * 58 * (1 - assessment.riskScore / 100)}`}
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-extrabold text-slate-100 font-mono">{assessment.riskScore}</span>
                <span className="text-[10px] text-slate-500 font-bold uppercase">Danger Score</span>
              </div>
            </div>
            <div className="text-xs text-slate-400">
              {assessment.riskScore > 75 ? (
                <span className="text-rose-400 font-bold">CRITICAL EXTREME THREAT ZONE</span>
              ) : assessment.riskScore > 40 ? (
                <span className="text-amber-400 font-bold">MODERATE THREAT LEVEL</span>
              ) : (
                <span className="text-emerald-400 font-bold">MIND LOCAL HAZARDS</span>
              )}
            </div>
          </div>

          {/* Forensic details cards */}
          <div className="md:col-span-2 p-6 bg-slate-950/40 border border-slate-900 rounded-2xl space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-900 pb-2">
              Gemini Vision Forensic Findings
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1 p-3 bg-slate-900/30 rounded-xl border border-slate-850">
                <span className="block font-bold text-slate-300">🌊 Water Height / Level</span>
                <p className="text-slate-400">{assessment.waterLevel}</p>
              </div>

              <div className="space-y-1 p-3 bg-slate-900/30 rounded-xl border border-slate-850">
                <span className="block font-bold text-slate-300">🚧 Blocked Transit Roads</span>
                <p className="text-slate-400">{assessment.blockedRoads}</p>
              </div>

              <div className="space-y-1 p-3 bg-slate-900/30 rounded-xl border border-slate-850">
                <span className="block font-bold text-slate-300">⚡ Electrical & Cable Hazards</span>
                <p className="text-slate-400">{assessment.electricalHazards}</p>
              </div>

              <div className="space-y-1 p-3 bg-slate-900/30 rounded-xl border border-slate-850">
                <span className="block font-bold text-slate-300">🌳 Vegetation / Tree Collapses</span>
                <p className="text-slate-400">{assessment.fallenTrees}</p>
              </div>

              <div className="space-y-1 p-3 bg-slate-900/30 rounded-xl border border-slate-850 sm:col-span-2">
                <span className="block font-bold text-slate-300">🏡 Core Structural & Building Seepage</span>
                <p className="text-slate-400">{assessment.buildingDamage}</p>
              </div>
            </div>

            {/* Actions list */}
            <div className="pt-2 space-y-2">
              <h5 className="text-[10px] font-bold text-rose-400 uppercase tracking-wider pl-1">Immediate Critical Safeguards</h5>
              <div className="space-y-2">
                {assessment.immediateActions.map((action, i) => (
                  <div key={i} className="p-3 bg-rose-500/5 border border-rose-500/10 rounded-xl text-xs text-rose-300 flex gap-2 items-start">
                    <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">{action}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

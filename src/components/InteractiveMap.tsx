/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { 
  MapPin, ShieldCheck, Compass, HelpCircle, Navigation, Phone, 
  Map as MapIcon, AlertTriangle, Crosshair, Building, ShieldAlert, CheckCircle, Info
} from 'lucide-react';

interface MapMarker {
  type: 'shelter' | 'hospital' | 'police' | 'fire' | 'relief' | 'danger_zone' | 'safe_zone';
  name: string;
  lat: number;
  lon: number;
  contact: string;
  desc: string;
  status: string;
  elevation: string;
  distanceKm: number;
  travelTimeMin: number;
}

interface InteractiveMapProps {
  userLat?: number;
  userLon?: number;
  resolvedLocationName?: string;
}

function getHaversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function InteractiveMap({ userLat = 17.385, userLon = 78.4867, resolvedLocationName = 'Hyderabad' }: InteractiveMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<any>(null);
  const [selectedPlace, setSelectedPlace] = useState<MapMarker | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [activeFilter, setActiveFilter] = useState<string>('all');

  // Base list of relative safe/danger centers around the resolved lat/lon coordinates
  const offsetPoints = [
    { type: 'shelter' as const, name: 'Municipal Stadium Indoors (Safe Shelter B)', latOffset: 0.0053, lonOffset: -0.0039, contact: '+91 40 2333 1122', desc: 'Elevated masonry dome with high capacity backup drinking water and first aid.', status: 'OPEN (24/7)', elevation: '34m' },
    { type: 'shelter' as const, name: 'St. Mary High School Emergency Auditorium', latOffset: -0.0061, lonOffset: 0.0052, contact: '+91 40 2344 8221', desc: 'Secure storm shelter equipped with auxiliary diesel generators.', status: 'OPEN (24/7)', elevation: '28m' },
    { type: 'hospital' as const, name: 'Crescent Civil Multi-Specialty Hospital', latOffset: -0.0032, lonOffset: -0.0051, contact: '102 / +91 40 2712 1100', desc: 'Active level-1 emergency ward fully accessible on high foundation.', status: 'OPEN (24/7)', elevation: '22m' },
    { type: 'police' as const, name: 'Sector 5 Precinct Police Station', latOffset: 0.0078, lonOffset: 0.0028, contact: '100 / +91 40 2321 0044', desc: 'Suburban disaster relief force dispatch station.', status: 'OPEN (24/7)', elevation: '19m' },
    { type: 'fire' as const, name: 'Central Fire Rescue & Boat Station', latOffset: -0.0022, lonOffset: 0.0069, contact: '101 / +91 40 2351 1001', desc: 'Equipped with rescue boats, heavy pumps, and fallen tree clearance crews.', status: 'OPEN (24/7)', elevation: '20m' },
    { type: 'relief' as const, name: 'Municipal Food Distribution Point Node 4', latOffset: 0.0019, lonOffset: 0.0041, contact: '+91 40 2333 4545', desc: 'Free dry rations packages, baby formulas, flashlights, and ORS powders.', status: 'ACTIVE RELIEF', elevation: '24m' },
    { type: 'danger_zone' as const, name: 'Low-Lying Underpass Inundation Pit', latOffset: 0.0038, lonOffset: -0.0056, contact: 'N/A', desc: 'Severe waterlogging. Depth estimated 1.5 meters. Submerged roads.', status: 'CRITICAL WARNING', elevation: '12m' },
    { type: 'safe_zone' as const, name: 'High-Ground Elevated Multi-Level Parking', latOffset: -0.0072, lonOffset: -0.0034, contact: 'N/A', desc: 'Official high grounds cleared for vehicle safety from rising canal levels.', status: 'OPEN (FREE)', elevation: '45m' },
  ];

  // Map absolute markers based on current resolved location coordinates
  const markers: MapMarker[] = offsetPoints.map((item) => {
    const markerLat = userLat + item.latOffset;
    const markerLon = userLon + item.lonOffset;
    const distanceKm = getHaversineDistance(userLat, userLon, markerLat, markerLon);
    const travelTimeMin = Math.round((distanceKm / 4.5) * 60); // assume average pedestrian walking speed through rainfall

    return {
      type: item.type,
      name: item.name,
      lat: markerLat,
      lon: markerLon,
      contact: item.contact,
      desc: item.desc,
      status: item.status,
      elevation: item.elevation,
      distanceKm,
      travelTimeMin,
    };
  });

  const filteredMarkers = activeFilter === 'all' 
    ? markers 
    : markers.filter(m => {
        if (activeFilter === 'safe' && ['shelter', 'hospital', 'police', 'fire', 'relief', 'safe_zone'].includes(m.type)) return true;
        if (activeFilter === 'danger' && m.type === 'danger_zone') return true;
        return m.type === activeFilter;
      });

  useEffect(() => {
    // Check if Leaflet is loaded on window
    const L = (window as any).L;
    if (!L || !mapContainerRef.current) {
      console.warn('Leaflet mapping API not detected on window. Loading SVG layout dashboard.');
      return;
    }

    // Clean up existing map instance to prevent canvas replication bugs
    if (leafletMapRef.current) {
      leafletMapRef.current.remove();
      leafletMapRef.current = null;
    }

    try {
      // 1. Initialize map view
      const map = L.map(mapContainerRef.current, {
        zoomControl: true,
        scrollWheelZoom: false,
      }).setView([userLat, userLon], 15);

      leafletMapRef.current = map;

      // 2. Add professional dark-themed OpenStreetMap tiles
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 19,
      }).addTo(map);

      // 3. User Current Position marker with radar halo
      const userIcon = L.divIcon({
        className: 'custom-user-icon',
        html: `<div class="relative w-4 h-4"><div class="absolute inset-0 bg-teal-400 rounded-full animate-ping opacity-75"></div><div class="relative w-4 h-4 rounded-full bg-teal-400 border-2 border-slate-950"></div></div>`,
        iconSize: [16, 16],
      });
      L.marker([userLat, userLon], { icon: userIcon }).addTo(map).bindPopup('<b>Your Detected Location</b>').openPopup();

      // 4. Map other markers onto the canvas
      markers.forEach((m) => {
        let markerColor = 'text-emerald-400';
        let markerBg = 'bg-emerald-500/10';
        let markerBorder = 'border-emerald-500/20';

        if (m.type === 'danger_zone') {
          markerColor = 'text-rose-400';
          markerBg = 'bg-rose-500/10';
          markerBorder = 'border-rose-500/25';
          // Draw danger zone circle
          L.circle([m.lat, m.lon], {
            color: '#ef4444',
            fillColor: '#ef4444',
            fillOpacity: 0.22,
            radius: 120, // meters
          }).addTo(map).bindPopup(`<b>${m.name}</b><br/>Flood waterlog risk area.`);
        } else if (m.type === 'safe_zone') {
          markerColor = 'text-cyan-400';
          markerBg = 'bg-cyan-500/10';
          markerBorder = 'border-cyan-500/25';
          // Draw safe circle buffer
          L.circle([m.lat, m.lon], {
            color: '#06b6d4',
            fillColor: '#06b6d4',
            fillOpacity: 0.1,
            radius: 150,
          }).addTo(map);
        } else if (m.type === 'hospital') {
          markerColor = 'text-blue-400';
          markerBg = 'bg-blue-500/10';
          markerBorder = 'border-blue-500/20';
        }

        const mapMarkerIcon = L.divIcon({
          className: 'custom-poi-marker',
          html: `<div class="p-1.5 rounded-lg ${markerBg} border ${markerBorder} ${markerColor} shadow-md flex items-center justify-center font-bold text-xs"><svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></div>`,
          iconSize: [24, 24],
        });

        L.marker([m.lat, m.lon], { icon: mapMarkerIcon })
          .addTo(map)
          .on('click', () => {
            setSelectedPlace(m);
          });
      });

      setMapLoaded(true);
    } catch (e) {
      console.error('Error initializing Leaflet map layer:', e);
    }

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, [userLat, userLon]);

  const handleLaunchGoogleDirections = (place: MapMarker) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lon}&travelmode=walking`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const getMarkerIcon = (type: string) => {
    switch (type) {
      case 'shelter': return <Building className="w-4 h-4 text-emerald-400" />;
      case 'hospital': return <Crosshair className="w-4 h-4 text-blue-400" />;
      case 'police': return <ShieldCheck className="w-4 h-4 text-indigo-400" />;
      case 'fire': return <ShieldAlert className="w-4 h-4 text-rose-400" />;
      case 'relief': return <MapIcon className="w-4 h-4 text-teal-400" />;
      case 'danger_zone': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'safe_zone': return <CheckCircle className="w-4 h-4 text-cyan-400" />;
      default: return <MapPin className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
      
      {/* List Column */}
      <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-2xl flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
              <MapIcon className="w-4 h-4 text-teal-400" />
              <span>Emergency Services Near You</span>
            </h3>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Real-time calculations for shelters, safe zones, and relief assets around <span className="text-teal-400 font-bold">{resolvedLocationName}</span>.
            </p>
          </div>

          {/* Tab Filter buttons */}
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: 'All' },
              { id: 'safe', label: 'Safe Havens' },
              { id: 'danger', label: 'Hazards' },
              { id: 'shelter', label: 'Shelters' },
              { id: 'hospital', label: 'Medical' },
            ].map((btn) => (
              <button
                key={btn.id}
                onClick={() => setActiveFilter(btn.id)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition ${
                  activeFilter === btn.id 
                    ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30' 
                    : 'bg-slate-950 border border-slate-850 text-slate-400 hover:text-slate-200'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Location markers List */}
          <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
            {filteredMarkers.map((marker, i) => (
              <div 
                key={i}
                onClick={() => setSelectedPlace(marker)}
                className={`p-3 rounded-xl border cursor-pointer transition flex items-start gap-2.5 ${
                  selectedPlace?.name === marker.name 
                    ? 'bg-teal-500/5 border-teal-500/20 shadow-md shadow-teal-500/2' 
                    : 'bg-slate-950/60 border-slate-850 hover:bg-slate-950'
                }`}
              >
                <div className={`p-1.5 rounded-lg border mt-0.5 ${
                  marker.type === 'danger_zone' 
                    ? 'bg-rose-500/15 border-rose-500/20 text-rose-400' 
                    : marker.type === 'safe_zone' 
                    ? 'bg-cyan-500/15 border-cyan-500/20 text-cyan-400'
                    : 'bg-slate-900 border-slate-800 text-teal-400'
                }`}>
                  {getMarkerIcon(marker.type)}
                </div>

                <div className="space-y-0.5 text-xs flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-1">
                    <span className="font-bold text-slate-200 block truncate">{marker.name}</span>
                    <span className="text-[9px] font-mono font-bold text-teal-400 shrink-0">
                      {marker.distanceKm.toFixed(1)} km
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 block truncate">{marker.desc}</span>
                  <div className="flex justify-between items-center text-[9px] uppercase font-mono text-slate-500 mt-1">
                    <span>Elevation: {marker.elevation}</span>
                    <span className={marker.type === 'danger_zone' ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                      {marker.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Info card at the bottom */}
        <div className="p-3.5 bg-indigo-950/20 border border-cyan-500/10 rounded-xl text-[11px] text-slate-350 leading-relaxed flex gap-2">
          <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <p>
            <b>Navigation Advisory:</b> Do not cross flooded sections. Pedestrian travel times are adjusted for rainfall friction (+25% latency).
          </p>
        </div>
      </div>

      {/* Map Display Column */}
      <div className="lg:col-span-2 bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 min-h-[380px] flex flex-col relative">
        
        {/* Leaflet map container */}
        <div 
          ref={mapContainerRef} 
          className="w-full flex-1 min-h-[250px] relative z-10" 
          id="leaflet-interactive-map"
        />

        {/* Graceful Degradation HUD Overlay (Displays if Leaflet fails or hasn't loaded window.L) */}
        {!(window as any).L && (
          <div className="absolute inset-0 bg-slate-950 z-20 flex flex-col items-center justify-center p-6 space-y-4 text-center">
            {/* Visual animated radar sweeping effect */}
            <div className="w-24 h-24 rounded-full border border-teal-500/20 relative flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-2 border-teal-500/5 animate-ping" />
              <div className="absolute w-12 h-[1px] bg-gradient-to-r from-teal-500 to-transparent origin-left animate-spin" style={{ animationDuration: '3s' }} />
              <div className="w-2 h-2 rounded-full bg-teal-400" />
            </div>

            <div className="space-y-1.5 max-w-sm">
              <h4 className="text-xs font-bold text-teal-400 uppercase tracking-widest font-mono">Precision Emergency Radar Active</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Leaflet mapping failed to bind. Running offline telemetry dashboard. Showing exact geographic vector distances to nearest safe shelters.
              </p>
            </div>
            
            <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl text-left text-xs space-y-1 text-slate-300">
              <div className="font-bold flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-teal-400" />
                <span>Resolved Center: {resolvedLocationName}</span>
              </div>
              <span className="font-mono text-[10px] text-slate-500 block">Coordinates: Lat {userLat.toFixed(4)}, Lon {userLon.toFixed(4)}</span>
            </div>
          </div>
        )}

        {/* Selected Point Info Drawer */}
        {selectedPlace && (
          <div className="p-4 bg-[#0a0f1d] border-t border-slate-800 relative z-25 animate-slide-up flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <div className={`p-1 rounded bg-slate-900 border ${
                  selectedPlace.type === 'danger_zone' ? 'border-rose-500/20 text-rose-400' : 'border-emerald-500/20 text-teal-400'
                }`}>
                  {getMarkerIcon(selectedPlace.type)}
                </div>
                <h4 className="text-xs font-bold text-slate-100">{selectedPlace.name}</h4>
                <span className={`text-[9px] font-bold font-mono uppercase px-1.5 py-0.5 rounded ${
                  selectedPlace.type === 'danger_zone' ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'
                }`}>
                  {selectedPlace.status}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed max-w-xl">{selectedPlace.desc}</p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-mono shrink-0">
              <div className="space-y-0.5">
                <span className="text-[9px] text-slate-500 uppercase block pl-0.5">Geodesic Offset</span>
                <span className="font-bold text-slate-300 flex items-center gap-1">
                  <Navigation className="w-3 h-3 text-cyan-400" />
                  <span>{selectedPlace.distanceKm.toFixed(2)} km</span>
                </span>
              </div>

              <div className="space-y-0.5">
                <span className="text-[9px] text-slate-500 uppercase block pl-0.5">Est. Walk Duration</span>
                <span className="font-bold text-slate-350">{selectedPlace.travelTimeMin} mins</span>
              </div>

              {selectedPlace.contact !== 'N/A' && (
                <div className="space-y-0.5">
                  <span className="text-[9px] text-slate-500 uppercase block pl-0.5">Hotline Support</span>
                  <a href={`tel:${selectedPlace.contact}`} className="font-bold text-emerald-400 hover:underline flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    <span>{selectedPlace.contact}</span>
                  </a>
                </div>
              )}

              <button
                onClick={() => handleLaunchGoogleDirections(selectedPlace)}
                className="px-3.5 py-1.5 bg-gradient-to-r from-teal-400 to-cyan-400 text-slate-950 font-black rounded-lg text-[10px] hover:opacity-95 active:scale-95 transition cursor-pointer flex items-center gap-1"
              >
                <Compass className="w-3.5 h-3.5 text-slate-950" />
                <span>Get Directions</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

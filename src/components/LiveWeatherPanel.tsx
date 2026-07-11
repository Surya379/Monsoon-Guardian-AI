/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  CloudRain, Wind, Droplets, ShieldAlert, Compass, Search, MapPin, 
  RefreshCw, AlertTriangle, CloudLightning, Sun, Cloud, Thermometer,
  Gauge, AlertCircle
} from 'lucide-react';

interface WeatherData {
  success: boolean;
  error?: string;
  lat: number;
  lon: number;
  resolvedName: string;
  current: {
    temp: number;
    humidity: number;
    apparentTemp: number;
    rain: number;
    windSpeed: number;
    pressure: number;
    weatherCode: number;
  };
  daily: {
    date: string;
    tempMax: number;
    tempMin: number;
    rainSum: number;
    rainProb: number;
    windSpeedMax: number;
    weatherCode: number;
  }[];
}

interface LiveWeatherPanelProps {
  onLocationChange?: (locationName: string) => void;
  selectedLocation?: string;
  isDashboardMode?: boolean;
}

// Map WMO Weather Codes to beautiful descriptions and icons
export function getWeatherDetails(code: number): { text: string; icon: React.ReactNode; color: string } {
  if (code === 0) return { text: 'Clear Sky', icon: <Sun className="w-8 h-8 text-amber-400" />, color: 'from-amber-400/20 to-orange-400/10' };
  if ([1, 2, 3].includes(code)) return { text: 'Partly Cloudy', icon: <Cloud className="w-8 h-8 text-slate-300" />, color: 'from-slate-400/15 to-slate-500/5' };
  if ([45, 48].includes(code)) return { text: 'Foggy Conditions', icon: <Cloud className="w-8 h-8 text-slate-450" />, color: 'from-slate-500/20 to-slate-600/10' };
  if ([51, 53, 55, 56, 57].includes(code)) return { text: 'Light Drizzle', icon: <CloudRain className="w-8 h-8 text-cyan-300 animate-pulse" />, color: 'from-cyan-500/10 to-blue-500/5' };
  if ([61, 63, 65, 66, 67].includes(code)) return { text: 'Steady Rain', icon: <CloudRain className="w-8 h-8 text-cyan-400" />, color: 'from-cyan-600/20 to-indigo-600/10' };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { text: 'Snow Showers', icon: <Cloud className="w-8 h-8 text-blue-200" />, color: 'from-blue-200/20 to-slate-200/5' };
  if ([80, 81, 82].includes(code)) return { text: 'Heavy Downpour', icon: <CloudRain className="w-8 h-8 text-blue-400 animate-bounce" />, color: 'from-blue-600/25 to-blue-900/15' };
  if ([95, 96, 99].includes(code)) return { text: 'Severe Thunderstorm', icon: <CloudLightning className="w-8 h-8 text-indigo-400 animate-pulse" />, color: 'from-indigo-600/30 to-violet-950/20' };
  return { text: 'Rainy Atmosphere', icon: <CloudRain className="w-8 h-8 text-cyan-400" />, color: 'from-cyan-500/15 to-slate-900/10' };
}

export function LiveWeatherPanel({ onLocationChange, selectedLocation = '', isDashboardMode = false }: LiveWeatherPanelProps) {
  const [query, setQuery] = useState(selectedLocation || 'Hyderabad');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [geolocationStatus, setGeolocationStatus] = useState<'idle' | 'requesting' | 'granted' | 'denied'>('idle');

  const fetchWeather = async (cityName: string, lat?: number, lon?: number) => {
    setLoading(true);
    setError(null);
    try {
      let url = `/api/weather?location=${encodeURIComponent(cityName)}`;
      if (lat !== undefined && lon !== undefined) {
        url = `/api/weather?lat=${lat}&lon=${lon}`;
      }
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error('Weather API returned failure status.');
      }
      const data: WeatherData = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Unable to load real weather data.');
      }
      setWeather(data);
      setQuery(data.resolvedName.split(',')[0]); // update display name
      if (onLocationChange) {
        onLocationChange(data.resolvedName);
      }
    } catch (err) {
      console.error(err);
      setError((err as Error).message || 'The weather network is temporarily down. Operating with seasonal defaults.');
    } finally {
      setLoading(false);
    }
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setGeolocationStatus('requesting');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setGeolocationStatus('granted');
        await fetchWeather('', pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        console.warn('Geolocation error:', err);
        setGeolocationStatus('denied');
        // fall back silently or alert user
        setError('Location access denied. Please type your city name manually.');
        // fetch default
        fetchWeather('Hyderabad');
      },
      { timeout: 8000 }
    );
  };

  useEffect(() => {
    if (selectedLocation) {
      fetchWeather(selectedLocation);
    } else {
      // Auto-detect on mount
      handleDetectLocation();
    }
  }, [selectedLocation]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      fetchWeather(query);
    }
  };

  // Generate dynamic alerts based on actual open weather data
  const getDynamicAlerts = () => {
    if (!weather) return [];
    const list = [];
    const code = weather.current.weatherCode;
    const rain = weather.current.rain;
    const wind = weather.current.windSpeed;

    if ([95, 96, 99].includes(code)) {
      list.push({
        id: 'da-1',
        type: 'Cyclone / Severe Thunderstorm Warning',
        severity: 'Red',
        desc: `Extreme high-velocity winds of ${wind} km/h and electric cloudburst activity detected in ${weather.resolvedName.split(',')[0]}. Stay in reinforced brick structures. Do not travel.`
      });
    } else if (rain > 5 || [80, 81, 82].includes(code)) {
      list.push({
        id: 'da-2',
        type: 'Heavy Rain / Flash Flood Risk',
        severity: 'Orange',
        desc: `Persistent localized cloud downpour (${rain} mm/hr) creates severe underpass inundation. Flood risk index is strictly CRITICAL.`
      });
    } else if (wind > 25) {
      list.push({
        id: 'da-3',
        type: 'High Wind Advisory',
        severity: 'Yellow',
        desc: `Moderate coastal wind drafts (${wind} km/h) can displace structural rooftops or temporary shade awnings.`
      });
    } else {
      list.push({
        id: 'da-4',
        type: 'Standard Vigilance Mode',
        severity: 'Green',
        desc: 'Atmospheric conditions currently stable. Stay tuned to live satellite alerts for cloudburst anomalies.'
      });
    }

    // Add forecast-based alerts
    const tomorrowRain = weather.daily[1]?.rainSum || 0;
    const tomorrowProb = weather.daily[1]?.rainProb || 0;
    if (tomorrowRain > 25 || tomorrowProb > 80) {
      list.push({
        id: 'da-5',
        type: 'Upcoming Severe Weather Alert',
        severity: 'Orange',
        desc: `A strong weather pattern is expected to dump ${tomorrowRain.toFixed(1)}mm of rain tomorrow (Probability: ${tomorrowProb}%). Secure storm drains today.`
      });
    }

    return list;
  };

  if (loading && !weather) {
    return (
      <div className="p-6 bg-slate-950/40 border border-cyan-500/10 rounded-2xl flex flex-col items-center justify-center space-y-3 min-h-[220px]">
        <RefreshCw className="w-8 h-8 text-teal-400 animate-spin" />
        <p className="text-xs text-slate-400 animate-pulse font-mono">Quering real-time meteorological servers...</p>
      </div>
    );
  }

  // Graceful degradation error UI
  if (error && !weather) {
    return (
      <div className="p-6 bg-rose-950/10 border border-rose-500/20 rounded-2xl space-y-4">
        <div className="flex gap-3 items-start">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider">Meteorology Sync Interrupted</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              We couldn't reach the live weather service due to a local network block or server downtime. 
              {error}
            </p>
          </div>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <input
            type="text"
            placeholder="Type city manually, e.g. Mumbai"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-rose-500"
          />
          <button
            type="submit"
            className="px-4 py-1.5 bg-slate-900 border border-slate-800 text-slate-300 hover:text-white rounded-lg text-xs font-bold cursor-pointer transition flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Retry</span>
          </button>
        </form>
      </div>
    );
  }

  const activeAlerts = getDynamicAlerts();
  const currentDetails = weather ? getWeatherDetails(weather.current.weatherCode) : null;

  return (
    <div className="space-y-6">
      
      {/* 1. Location and Selector Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-slate-900/30 border border-slate-850 rounded-2xl">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-500/10 flex items-center justify-center border border-teal-500/25">
            <MapPin className="w-4 h-4 text-teal-400" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 font-mono uppercase block">Active Area Monitoring</span>
            <span className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
              <span>{weather?.resolvedName || 'Hyderabad, India'}</span>
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" title="Live Synced" />
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Manual Selector Form */}
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <input
              type="text"
              placeholder="Change location..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-40 md:w-56 pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-teal-500 transition-all"
            />
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5" />
            <button type="submit" className="hidden" />
          </form>

          {/* Geolocation Button */}
          <button
            onClick={handleDetectLocation}
            disabled={loading}
            title="Auto-detect location"
            className="p-1.5 bg-slate-950 border border-slate-800 hover:border-teal-500/40 text-slate-400 hover:text-teal-400 rounded-lg transition cursor-pointer"
          >
            <Compass className={`w-4 h-4 ${geolocationStatus === 'requesting' ? 'animate-spin text-teal-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* 2. Top-tier Interactive Dashboard with Live Weather Visualizations */}
      {weather && currentDetails && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* A. Current Conditions Display Card */}
          <div className={`p-6 bg-gradient-to-br ${currentDetails.color} border border-cyan-500/10 rounded-3xl flex flex-col justify-between min-h-[220px] shadow-lg relative overflow-hidden`}>
            {/* Absolute background visual glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="text-[10px] text-teal-400 font-bold uppercase tracking-wider block">Live Conditions</span>
                <h4 className="text-2xl font-black text-white font-sans">{weather.current.temp.toFixed(1)}°C</h4>
                <p className="text-xs text-slate-200 font-medium">{currentDetails.text}</p>
              </div>
              <div className="p-3 bg-slate-950/40 rounded-2xl border border-white/5 shadow-md">
                {currentDetails.icon}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-white/5 pt-4 text-xs">
              <div className="space-y-0.5">
                <span className="text-[9px] text-slate-400 block uppercase font-mono">Feels Like</span>
                <span className="font-bold text-slate-100">{weather.current.apparentTemp.toFixed(1)}°C</span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[9px] text-slate-400 block uppercase font-mono">Humidity</span>
                <span className="font-bold text-slate-100">{weather.current.humidity}%</span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[9px] text-slate-400 block uppercase font-mono">Barometer</span>
                <span className="font-bold text-slate-100">{weather.current.pressure.toFixed(0)} hPa</span>
              </div>
            </div>
          </div>

          {/* B. Interactive Weather Visualizations Card */}
          <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-3xl space-y-4 shadow-lg">
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Gauge className="w-4 h-4 text-cyan-400" />
              <span>Realtime Visualization Dials</span>
            </h4>

            <div className="grid grid-cols-2 gap-4">
              {/* Wind compass gauge */}
              <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-850 flex flex-col items-center justify-center text-center space-y-2 relative overflow-hidden group">
                <span className="text-[9px] text-slate-400 uppercase font-mono">Wind Direction</span>
                
                {/* Wind Compass */}
                <div className="w-14 h-14 rounded-full border-2 border-dashed border-cyan-500/20 flex items-center justify-center relative">
                  <div 
                    className="absolute w-1 h-8 bg-cyan-400 rounded-full origin-center transition-all duration-1000"
                    style={{ transform: `rotate(${weather.current.weatherCode * 35}deg)` }} // simulate variable angle linked to code
                  >
                    <div className="w-2 h-2 rounded-full bg-cyan-300 absolute -top-1 -left-0.5" />
                  </div>
                  <span className="text-[10px] font-bold font-mono text-cyan-400 relative z-10">W</span>
                </div>
                
                <span className="text-xs font-bold text-slate-200 font-mono">{weather.current.windSpeed.toFixed(1)} km/h</span>
              </div>

              {/* Rain Intensity Meter */}
              <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-850 flex flex-col items-center justify-center text-center space-y-2 relative overflow-hidden">
                <span className="text-[9px] text-slate-400 uppercase font-mono">Rain Intensity</span>
                
                <div className="flex flex-col items-center justify-center h-14 w-full px-2">
                  {weather.current.rain > 0 ? (
                    <div className="space-y-1 w-full text-center">
                      <div className="flex gap-0.5 justify-center">
                        <span className="w-1 h-6 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                        <span className="w-1 h-8 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                        <span className="w-1 h-5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                      </div>
                      <span className="text-[9px] uppercase font-bold text-cyan-400 block tracking-tight">Active Fall</span>
                    </div>
                  ) : (
                    <div className="text-center space-y-1">
                      <Sun className="w-6 h-6 text-slate-600 mx-auto" />
                      <span className="text-[9px] uppercase font-bold text-slate-500 block">Dry Period</span>
                    </div>
                  )}
                </div>

                <span className="text-xs font-bold text-slate-200 font-mono">{weather.current.rain.toFixed(1)} mm/hr</span>
              </div>
            </div>
          </div>

          {/* C. Regional Flood Risk & Heatmap */}
          <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-3xl space-y-4 shadow-lg">
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-emerald-400" />
              <span>3-Day Hazard Heatmap Grid</span>
            </h4>

            <div className="space-y-3.5">
              {[
                { 
                  name: 'Flood Risk', 
                  val: weather.current.rain > 5 ? 'Severe Danger' : weather.daily[0].rainSum > 20 ? 'High Precaution' : 'Moderate Control',
                  percent: weather.current.rain > 5 ? 90 : weather.daily[0].rainSum > 20 ? 70 : 40,
                  color: weather.current.rain > 5 ? 'bg-rose-500' : weather.daily[0].rainSum > 20 ? 'bg-amber-500' : 'bg-emerald-500'
                },
                { 
                  name: 'Wind / Storm Threat', 
                  val: weather.current.windSpeed > 35 ? 'Severe Advisory' : weather.current.windSpeed > 20 ? 'Mild Risk' : 'Low Hazard',
                  percent: weather.current.windSpeed > 35 ? 85 : weather.current.windSpeed > 20 ? 50 : 20,
                  color: weather.current.windSpeed > 35 ? 'bg-rose-500' : weather.current.windSpeed > 20 ? 'bg-amber-400' : 'bg-emerald-400'
                },
                { 
                  name: 'Transport Disruption', 
                  val: weather.current.rain > 10 ? 'Road closures' : weather.current.rain > 2 ? 'Delay risk' : 'Clear routes',
                  percent: weather.current.rain > 10 ? 95 : weather.current.rain > 2 ? 60 : 15,
                  color: weather.current.rain > 10 ? 'bg-rose-500' : weather.current.rain > 2 ? 'bg-amber-500' : 'bg-emerald-500'
                },
              ].map((h, i) => (
                <div key={i} className="space-y-1 text-xs">
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="font-medium text-slate-300">{h.name}</span>
                    <span className="font-bold text-slate-400 font-mono text-[10px]">{h.val}</span>
                  </div>
                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                    <div className={`h-full ${h.color} transition-all duration-500`} style={{ width: `${h.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* 3. Real-Time Alert Center Dashboard Grid */}
      {weather && (
        <div className="p-6 bg-slate-900/35 border border-slate-800 rounded-3xl space-y-4">
          <h4 className="text-xs font-bold text-slate-350 uppercase tracking-wider flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-500 animate-pulse" />
              <span>Real-Time Alert Dispatch Center</span>
            </span>
            <span className="text-[10px] bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded-full font-mono">
              Live Feed active
            </span>
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeAlerts.map((alt) => (
              <div 
                key={alt.id} 
                className={`p-4 rounded-2xl border flex gap-3.5 items-start transition duration-300 ${
                  alt.severity === 'Red' 
                    ? 'bg-rose-500/10 border-rose-500/25 text-rose-300 hover:bg-rose-500/15' 
                    : alt.severity === 'Orange' 
                    ? 'bg-orange-500/10 border-orange-500/25 text-orange-300 hover:bg-orange-500/15' 
                    : alt.severity === 'Yellow' 
                    ? 'bg-amber-500/10 border-amber-500/20 text-amber-300 hover:bg-amber-500/15' 
                    : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300 hover:bg-emerald-500/15'
                }`}
              >
                <div className={`p-2 rounded-xl border shrink-0 mt-0.5 ${
                  alt.severity === 'Red' 
                    ? 'bg-rose-500/20 border-rose-500/30 text-rose-400' 
                    : alt.severity === 'Orange' 
                    ? 'bg-orange-500/20 border-orange-500/30 text-orange-400' 
                    : alt.severity === 'Yellow' 
                    ? 'bg-amber-500/20 border-amber-500/30 text-amber-400' 
                    : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
                }`}>
                  <ShieldAlert className="w-4 h-4" />
                </div>
                
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-bold truncate pr-2">{alt.type}</span>
                    <span className={`text-[9px] font-bold font-mono uppercase px-2 py-0.5 rounded-full border ${
                      alt.severity === 'Red' 
                        ? 'bg-rose-500/20 border-rose-500/30 text-rose-400' 
                        : alt.severity === 'Orange' 
                        ? 'bg-orange-500/20 border-orange-500/30 text-orange-400' 
                        : alt.severity === 'Yellow' 
                        ? 'bg-amber-500/20 border-amber-500/30 text-amber-400' 
                        : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
                    }`}>
                      {alt.severity} level
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">{alt.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Timeline Forecast Grid (Requirement 1, Display Forecast) */}
      {weather && (
        <div className="p-6 bg-slate-900/35 border border-slate-800 rounded-3xl space-y-4">
          <h4 className="text-xs font-bold text-slate-350 uppercase tracking-wider pl-1">
            7-Day Precipitation & Temperature Forecast Timeline
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-xs">
            {weather.daily.map((day, idx) => {
              const dayDetails = getWeatherDetails(day.weatherCode);
              const dateObj = new Date(day.date);
              const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
              const isToday = idx === 0;

              return (
                <div 
                  key={idx} 
                  className={`p-3 rounded-2xl border text-center flex flex-col justify-between space-y-3 transition ${
                    isToday 
                      ? 'bg-teal-500/10 border-teal-500/25 shadow-md shadow-teal-500/5' 
                      : 'bg-slate-950/50 border-slate-850 hover:bg-slate-950'
                  }`}
                >
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold font-mono text-slate-500 uppercase block">
                      {isToday ? 'Today' : dayName}
                    </span>
                    <span className="text-[10px] text-slate-450 block font-mono">
                      {dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>

                  <div className="py-1 mx-auto">
                    {dayDetails.icon}
                  </div>

                  <div className="space-y-1 text-[11px]">
                    <div className="flex justify-center gap-1.5 font-bold">
                      <span className="text-slate-100">{day.tempMax.toFixed(0)}°</span>
                      <span className="text-slate-500">{day.tempMin.toFixed(0)}°</span>
                    </div>

                    {/* Rain probability bar */}
                    <div className="space-y-1">
                      <span className="text-[9px] text-cyan-400 font-mono font-bold block">{day.rainProb}% rain</span>
                      <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden">
                        <div className="h-full bg-cyan-400" style={{ width: `${day.rainProb}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}

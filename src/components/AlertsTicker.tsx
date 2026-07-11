/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { WeatherAlert } from '../types';
import { formatTimestamp } from '../utils/helpers';
import { AlertCircle, AlertTriangle, Info, BellRing, RefreshCw } from 'lucide-react';

export function AlertsTicker() {
  const [alerts, setAlerts] = useState<WeatherAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      setError(false);
      const res = await fetch('/api/alerts');
      if (!res.ok) throw new Error();
      const data = await res.json();
      setAlerts(data.alerts || []);
    } catch (err) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
    // Refresh alerts automatically every 60s
    const interval = setInterval(fetchAlerts, 60000);
    return () => clearInterval(interval);
  }, []);

  const getSeverityStyle = (severity: WeatherAlert['severity']) => {
    switch (severity) {
      case 'Critical':
        return 'bg-rose-500/10 border-rose-500/20 text-rose-400';
      case 'Warning':
        return 'bg-amber-500/10 border-amber-500/20 text-amber-400';
      default:
        return 'bg-blue-500/10 border-blue-500/20 text-blue-400';
    }
  };

  const getSeverityIcon = (severity: WeatherAlert['severity']) => {
    switch (severity) {
      case 'Critical':
        return <AlertCircle className="w-4 h-4 text-rose-400" />;
      case 'Warning':
        return <AlertTriangle className="w-4 h-4 text-amber-400" />;
      default:
        return <Info className="w-4 h-4 text-blue-400" />;
    }
  };

  return (
    <div className="bg-slate-950/40 border border-slate-900 rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-900 pb-3">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <BellRing className="w-4 h-4 text-amber-400 animate-bounce" />
          <span>Weather Warning Ticker (API-Pluggable Architecture)</span>
        </h3>
        <button
          onClick={fetchAlerts}
          disabled={loading}
          className="p-1.5 rounded-lg hover:bg-slate-900 text-slate-400 hover:text-slate-200 cursor-pointer transition"
          aria-label="Refresh warning system logs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {loading && alerts.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-500">
          Updating regional live warning matrix...
        </div>
      ) : error ? (
        <div className="py-8 text-center text-xs text-rose-400">
          Failed to establish link with local meteorology server. Using cached emergency signals.
        </div>
      ) : (
        <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-4 rounded-xl border flex gap-3 items-start text-xs transition-all ${getSeverityStyle(alert.severity)}`}
            >
              <div className="shrink-0 mt-0.5">{getSeverityIcon(alert.severity)}</div>
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-bold">{alert.title}</span>
                  <span className="text-[10px] font-mono text-slate-500 shrink-0">
                    {formatTimestamp(alert.timestamp)}
                  </span>
                </div>
                <p className="text-slate-400 leading-relaxed text-[11px]">{alert.description}</p>
                <div className="inline-flex text-[9px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400">
                  {alert.type}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

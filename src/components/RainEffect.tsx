/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { CloudRain, Zap, CloudDrizzle, Settings2, CloudLightning, Sun, Sunrise, Sunset, Moon } from 'lucide-react';

interface RainEffectProps {
  intensity?: 'drizzle' | 'rain' | 'downpour';
  timeOfDay?: 'morning' | 'evening' | 'night';
  onChangeTimeOfDay?: (time: 'morning' | 'evening' | 'night') => void;
}

export function RainEffect({ 
  intensity = 'rain',
  timeOfDay: propTimeOfDay,
  onChangeTimeOfDay
}: RainEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [currentIntensity, setCurrentIntensity] = useState<'drizzle' | 'rain' | 'downpour'>(intensity);
  const [localTimeOfDay, setLocalTimeOfDay] = useState<'morning' | 'evening' | 'night'>('night');

  const timeOfDay = propTimeOfDay !== undefined ? propTimeOfDay : localTimeOfDay;
  const setTimeOfDay = onChangeTimeOfDay !== undefined ? onChangeTimeOfDay : setLocalTimeOfDay;

  useEffect(() => {
    setCurrentIntensity(intensity);
  }, [intensity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Particle class for individual rain drops
    class Drop {
      x: number = 0;
      y: number = 0;
      length: number = 0;
      speed: number = 0;
      opacity: number = 0;
      wind: number = 0;

      constructor() {
        this.reset();
        // Stagger initial Y position so they don't all fall in a block on start
        this.y = Math.random() * height;
      }

      reset() {
        this.x = Math.random() * (width + 100); // offset slightly for wind angle
        this.y = -40;
        
        // Define drop configurations based on selected rain intensity
        let minLength = 10;
        let maxLength = 20;
        let minSpeed = 8;
        let maxSpeed = 15;
        let windFactor = -1.8; // Slight angle from right to left (slanted rain)

        if (currentIntensity === 'drizzle') {
          minLength = 6;
          maxLength = 14;
          minSpeed = 6;
          maxSpeed = 11;
          this.opacity = Math.random() * 0.25 + 0.1;
        } else if (currentIntensity === 'downpour') {
          minLength = 22;
          maxLength = 36;
          minSpeed = 18;
          maxSpeed = 28;
          windFactor = -3.8; // Heavy gale winds
          this.opacity = Math.random() * 0.45 + 0.2;
        } else {
          // Standard Rain
          minLength = 14;
          maxLength = 24;
          minSpeed = 12;
          maxSpeed = 20;
          windFactor = -2.4;
          this.opacity = Math.random() * 0.35 + 0.15;
        }

        this.length = Math.random() * (maxLength - minLength) + minLength;
        this.speed = Math.random() * (maxSpeed - minSpeed) + minSpeed;
        this.wind = windFactor + (Math.random() * 0.6 - 0.3); // add slight variance
      }

      update() {
        this.y += this.speed;
        this.x += this.wind;

        // Reset drop if it exits screen bounds
        if (this.y > height + 20 || this.x < -40 || this.x > width + 40) {
          this.reset();
        }
      }

      draw(c: CanvasRenderingContext2D) {
        c.beginPath();
        // Crisp, glowing icy sky-blue rain color
        let strokeColor = `rgba(186, 230, 253, ${this.opacity})`;
        if (timeOfDay === 'morning') {
          // Warm gold-filtered morning rain
          strokeColor = `rgba(254, 243, 199, ${this.opacity * 1.25})`;
        } else if (timeOfDay === 'evening') {
          // Beautiful romantic sunset violet-pink rain
          strokeColor = `rgba(253, 242, 248, ${this.opacity * 1.15})`;
        }
        c.strokeStyle = strokeColor;
        c.lineWidth = currentIntensity === 'downpour' ? 1.4 : 1.0;
        c.moveTo(this.x, this.y);
        c.lineTo(this.x + this.wind, this.y + this.length);
        c.stroke();
      }
    }

    // Interactive canvas-drawn cloud nodes for layered mist
    class CloudNode {
      x: number = 0;
      y: number = 0;
      radiusX: number = 0;
      radiusY: number = 0;
      speed: number = 0;
      opacity: number = 0;
      color: string = '';

      constructor() {
        this.reset(true);
      }

      reset(isStart = false) {
        this.radiusX = Math.random() * 320 + 200;
        this.radiusY = this.radiusX * (Math.random() * 0.35 + 0.3);
        this.x = isStart ? Math.random() * width : width + this.radiusX;
        this.y = Math.random() * (height * 0.35); // Drifts in upper sky
        this.speed = Math.random() * 0.15 + 0.05; // Gentle drifting
        this.opacity = Math.random() * 0.12 + 0.05;
        
        const colors = [
          '15, 23, 42',   // deep slate
          '8, 18, 32',    // deep navy
          '22, 28, 46'    // storm grey
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.x -= this.speed;
        if (this.x < -this.radiusX) {
          this.reset(false);
        }
      }

      draw(c: CanvasRenderingContext2D) {
        c.save();
        c.beginPath();
        const grad = c.createRadialGradient(
          this.x, this.y, 0,
          this.x, this.y, this.radiusX
        );
        grad.addColorStop(0, `rgba(${this.color}, ${this.opacity})`);
        grad.addColorStop(0.5, `rgba(${this.color}, ${this.opacity * 0.4})`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        c.fillStyle = grad;
        c.translate(this.x, this.y);
        c.scale(1, this.radiusY / this.radiusX);
        c.arc(0, 0, this.radiusX, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    }

    // Initialize particles and clouds
    let maxDrops = 100;
    if (currentIntensity === 'drizzle') maxDrops = 55;
    if (currentIntensity === 'downpour') maxDrops = 180;

    const drops: Drop[] = Array.from({ length: maxDrops }, () => new Drop());
    const clouds: CloudNode[] = Array.from({ length: 8 }, () => new CloudNode());

    // Window resize handler
    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      
      drops.forEach((d) => {
        d.x = Math.random() * width;
        d.y = Math.random() * height;
      });
      clouds.forEach((cl) => {
        cl.x = Math.random() * width;
        cl.y = Math.random() * (height * 0.35);
      });
    };
    window.addEventListener('resize', handleResize);

    const drawLoop = () => {
      ctx.clearRect(0, 0, width, height);

      // Render drifting cloud nodes first (behind the rain)
      clouds.forEach((cloud) => {
        cloud.update();
        cloud.draw(ctx);
      });

      // Render raindrops
      drops.forEach((drop) => {
        drop.update();
        drop.draw(ctx);
      });

      // Ambient background glow (Simulating misty storm clouds)
      const gradient = ctx.createRadialGradient(
        width / 2,
        height / 4,
        10,
        width / 2,
        height / 2,
        width
      );
      if (timeOfDay === 'morning') {
        gradient.addColorStop(0, 'rgba(245, 158, 11, 0.05)'); // golden/amber dawn mist
        gradient.addColorStop(0.5, 'rgba(71, 85, 105, 0.05)'); 
        gradient.addColorStop(1, 'rgba(30, 41, 59, 0.02)');
      } else if (timeOfDay === 'evening') {
        gradient.addColorStop(0, 'rgba(236, 72, 153, 0.05)'); // pink sunset mist
        gradient.addColorStop(0.5, 'rgba(49, 46, 129, 0.06)'); 
        gradient.addColorStop(1, 'rgba(15, 23, 42, 0.02)');
      } else {
        gradient.addColorStop(0, 'rgba(34, 211, 238, 0.03)'); // subtle neon cyan mist
        gradient.addColorStop(0.5, 'rgba(30, 41, 59, 0.04)'); 
        gradient.addColorStop(1, 'rgba(15, 23, 42, 0.01)');
      }
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      animationFrameId = requestAnimationFrame(drawLoop);
    };

    drawLoop();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [currentIntensity, timeOfDay]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
      <style>{`
        @keyframes drift-slow {
          0% { transform: translateX(-100%) scale(1); }
          50% { transform: translateX(50vw) scale(1.15); }
          100% { transform: translateX(100vw) scale(1); }
        }
        @keyframes drift-medium {
          0% { transform: translateX(-80%) scale(1.2); }
          50% { transform: translateX(40vw) scale(1.05); }
          100% { transform: translateX(100vw) scale(1.2); }
        }
        @keyframes lightning-flash-1 {
          0%, 78%, 82%, 86%, 100% { opacity: 0; filter: drop-shadow(0 0 0px transparent); }
          79%, 81% { opacity: 0.95; filter: drop-shadow(0 0 25px #38bdf8); }
          80% { opacity: 1; filter: drop-shadow(0 0 45px #ffffff); }
          83%, 85% { opacity: 0.35; filter: drop-shadow(0 0 12px #0284c7); }
        }
        @keyframes lightning-flash-2 {
          0%, 45%, 49%, 53%, 100% { opacity: 0; filter: drop-shadow(0 0 0px transparent); }
          46%, 48% { opacity: 0.85; filter: drop-shadow(0 0 20px #22d3ee); }
          47% { opacity: 1; filter: drop-shadow(0 0 40px #bae6fd); }
          50%, 52% { opacity: 0.25; filter: drop-shadow(0 0 10px #0891b2); }
        }
        @keyframes lightning-flash-3 {
          0%, 91%, 95%, 99%, 100% { opacity: 0; filter: drop-shadow(0 0 0px transparent); }
          92%, 94% { opacity: 0.9; filter: drop-shadow(0 0 20px #818cf8); }
          93% { opacity: 1; filter: drop-shadow(0 0 35px #ffffff); }
          96%, 98% { opacity: 0.2; filter: drop-shadow(0 0 10px #4f46e5); }
        }
        .animate-lightning-1 {
          animation: lightning-flash-1 7s infinite;
        }
        .animate-lightning-2 {
          animation: lightning-flash-2 11s infinite;
        }
        .animate-lightning-3 {
          animation: lightning-flash-3 15s infinite;
        }
      `}</style>

      {/* Cinematic storm sky base background with dark photographic backdrop */}
      {timeOfDay === 'morning' && (
        <>
          <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#131b2e] via-[#2a3c5a] to-[#d97706]/20 transition-all duration-1000" />
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30 z-0 mix-blend-color-dodge filter brightness-[1.15] contrast-[1.1] transition-all duration-1000" 
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1494005612480-90f50fd9376f?auto=format&fit=crop&w=1920&q=80')" }} 
          />
          {/* Beautiful, warm sunrise light bleeding at the horizon */}
          <div className="absolute bottom-0 left-0 right-0 h-[45vh] bg-gradient-to-t from-[#f59e0b]/25 via-[#b45309]/10 to-transparent pointer-events-none z-0 mix-blend-screen transition-all duration-1000" />
          {/* Electrifying sunrise central ray glow */}
          <div className="absolute top-[10%] left-1/2 -translate-x-1/2 -translate-y-[10%] w-[90vw] h-[55vh] bg-gradient-to-r from-amber-500/12 via-teal-500/10 to-slate-500/10 blur-3xl rounded-full mix-blend-screen pointer-events-none z-0 transition-all duration-1000" />
        </>
      )}

      {timeOfDay === 'evening' && (
        <>
          <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#0a0715] via-[#1b123a] to-[#ec4899]/15 transition-all duration-1000" />
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-35 z-0 mix-blend-color-dodge filter brightness-[1.1] contrast-[1.15] transition-all duration-1000" 
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?auto=format&fit=crop&w=1920&q=80')" }} 
          />
          {/* Beautiful, warm setting sunset light bleeding at the horizon */}
          <div className="absolute bottom-0 left-0 right-0 h-[45vh] bg-gradient-to-t from-[#f43f5e]/30 via-[#a21caf]/12 to-transparent pointer-events-none z-0 mix-blend-screen transition-all duration-1000" />
          {/* Sunset pink central ray glow */}
          <div className="absolute top-[10%] left-1/2 -translate-x-1/2 -translate-y-[10%] w-[90vw] h-[55vh] bg-gradient-to-r from-pink-500/15 via-indigo-500/15 to-purple-500/10 blur-3xl rounded-full mix-blend-screen pointer-events-none z-0 transition-all duration-1000" />
        </>
      )}

      {timeOfDay === 'night' && (
        <>
          <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#04040a] via-[#09152b] to-[#0c0d1e] transition-all duration-1000" />
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40 z-0 mix-blend-color-dodge filter brightness-[1.1] contrast-[1.15] transition-all duration-1000" 
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?auto=format&fit=crop&w=1920&q=80')" }} 
          />
          {/* Beautiful, warm setting sunset light bleeding at the horizon */}
          <div className="absolute bottom-0 left-0 right-0 h-[45vh] bg-gradient-to-t from-[#f97316]/22 via-[#ec4899]/8 to-transparent pointer-events-none z-0 mix-blend-screen transition-all duration-1000" />
          {/* Electrifying cyan sunset central ray glow */}
          <div className="absolute top-[10%] left-1/2 -translate-x-1/2 -translate-y-[10%] w-[90vw] h-[55vh] bg-gradient-to-r from-cyan-500/15 via-teal-500/20 to-indigo-500/10 blur-3xl rounded-full mix-blend-screen pointer-events-none z-0 transition-all duration-1000" />
        </>
      )}

      {/* Synchronized ambient flash layers across the whole sky */}
      <div className="absolute inset-0 bg-cyan-400/12 mix-blend-screen opacity-0 pointer-events-none animate-lightning-1 z-0" />
      <div className="absolute inset-0 bg-blue-400/8 mix-blend-screen opacity-0 pointer-events-none animate-lightning-2 z-0" />
      <div className="absolute inset-0 bg-indigo-400/12 mix-blend-screen opacity-0 pointer-events-none animate-lightning-3 z-0" />

      {/* Branching SVG Lightning Bolts */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute w-44 h-[350px] top-0 left-[18%] opacity-0 animate-lightning-1 pointer-events-none z-0">
        <path d="M 50 0 L 45 25 L 53 38 L 41 62 L 50 72 L 35 100" stroke="#bae6fd" strokeWidth="2" fill="none" />
        <path d="M 50 0 L 45 25 L 53 38 L 41 62 L 50 72 L 35 100" stroke="#38bdf8" strokeWidth="6" fill="none" className="blur-[4px] opacity-70" />
      </svg>

      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute w-56 h-[450px] top-0 left-[48%] opacity-0 animate-lightning-2 pointer-events-none z-0">
        <path d="M 40 0 L 48 20 L 33 42 L 51 58 L 42 78 L 55 100" stroke="#e0f2fe" strokeWidth="2.2" fill="none" />
        <path d="M 40 0 L 48 20 L 33 42 L 51 58 L 42 78 L 55 100" stroke="#06b6d4" strokeWidth="7" fill="none" className="blur-[5px] opacity-60" />
        <path d="M 48 20 L 58 35 L 54 50" stroke="#bae6fd" strokeWidth="1.2" fill="none" />
      </svg>

      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute w-48 h-[400px] top-0 right-[15%] opacity-0 animate-lightning-3 pointer-events-none z-0">
        <path d="M 60 0 L 52 30 L 64 48 L 49 72 L 56 100" stroke="#e0f2fe" strokeWidth="2" fill="none" />
        <path d="M 60 0 L 52 30 L 64 48 L 49 72 L 56 100" stroke="#6366f1" strokeWidth="6" fill="none" className="blur-[4px] opacity-65" />
      </svg>

      {/* Layered aesthetic dark storm cumulus clouds */}
      <div className="absolute top-0 inset-x-0 h-[50vh] overflow-hidden pointer-events-none z-0 opacity-50">
        <div className="absolute top-4 left-[-10%] w-[480px] h-64 bg-slate-950/80 rounded-full blur-3xl animate-drift-slow" />
        <div className="absolute top-12 left-[25%] w-[600px] h-72 bg-indigo-950/90 rounded-full blur-3xl animate-drift-medium" />
        <div className="absolute top-[-40px] right-[-5%] w-[450px] h-64 bg-slate-950/85 rounded-full blur-3xl animate-drift-slow" style={{ animationDelay: '-30s' }} />
      </div>

      {/* Fixed heavy top dark cloud headers */}
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-[#020105] via-slate-950/60 to-transparent pointer-events-none z-0">
        <div className="absolute -top-14 left-[5%] w-[45%] h-52 bg-slate-950/95 rounded-full blur-3xl" />
        <div className="absolute -top-16 right-[5%] w-[40%] h-48 bg-[#080b15]/95 rounded-full blur-3xl" />
        <div className="absolute -top-24 left-[35%] w-[50%] h-60 bg-[#04020a]/95 rounded-full blur-3xl" />
      </div>

      {/* Render canvas rain drops */}
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full z-10 mix-blend-screen opacity-90" />
      
      {/* Light aesthetic visual controls in bottom right (Interactive UI) */}
      <div className="fixed bottom-4 right-4 z-50 pointer-events-auto bg-slate-950/85 border border-cyan-500/15 rounded-2xl p-3 flex flex-col gap-2.5 shadow-2xl max-w-[340px] text-[10px] text-slate-300 backdrop-blur-md">
        {/* Row 1: Time of Day */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-900 pb-2">
          <span className="flex items-center gap-1.5 text-slate-400 font-mono">
            <Sun className="w-3.5 h-3.5 text-amber-400" />
            <span>Atmospheric Sky:</span>
          </span>
          <div className="flex gap-1">
            {[
              { id: 'morning', label: 'Morning', icon: Sunrise, color: 'text-amber-300' },
              { id: 'evening', label: 'Evening', icon: Sunset, color: 'text-pink-400' },
              { id: 'night', label: 'Night', icon: Moon, color: 'text-indigo-300' }
            ].map((time) => (
              <button
                id={`sky-${time.id}`}
                key={time.id}
                onClick={() => setTimeOfDay(time.id as any)}
                className={`px-2.5 py-1 rounded-full font-semibold transition cursor-pointer flex items-center gap-1 ${
                  timeOfDay === time.id
                    ? 'bg-amber-500/20 border border-amber-500/35 text-amber-200 font-bold shadow-sm shadow-amber-500/10'
                    : 'hover:text-slate-200 hover:bg-slate-900/60 border border-transparent text-slate-400'
                }`}
              >
                <time.icon className={`w-3 h-3 ${time.color}`} />
                <span>{time.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Row 2: Precip Intensity */}
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-400 font-mono">
            <Settings2 className="w-3.5 h-3.5 text-teal-400" />
            <span>Ambient Precip:</span>
          </span>
          <div className="flex gap-1">
            {[
              { id: 'drizzle', label: 'Drizzle', icon: CloudDrizzle, color: 'text-cyan-400' },
              { id: 'rain', label: 'Rain', icon: CloudRain, color: 'text-teal-400' },
              { id: 'downpour', label: 'Downpour', icon: CloudLightning, color: 'text-amber-400' }
            ].map((mode) => (
              <button
                id={`precip-${mode.id}`}
                key={mode.id}
                onClick={() => setCurrentIntensity(mode.id as any)}
                className={`px-2.5 py-1 rounded-full font-semibold transition cursor-pointer flex items-center gap-1 ${
                  currentIntensity === mode.id
                    ? 'bg-teal-500/20 border border-teal-500/35 text-teal-300 font-bold shadow-sm shadow-teal-500/10'
                    : 'hover:text-slate-200 hover:bg-slate-900/60 border border-transparent text-slate-400'
                }`}
              >
                <mode.icon className={`w-3 h-3 ${mode.color}`} />
                <span>{mode.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

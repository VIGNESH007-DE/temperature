// ============================================
// Live Temperature Card Component
// ============================================
// Displays current temperature with animated gauge,
// status indicators, and data source information.

import { useState, useEffect } from 'react';
import {
  Thermometer,
  ThermometerSun,
  Clock,
  Radio,
  CloudSun,
  RefreshCw,
} from 'lucide-react';
import { useTemperatureMonitor } from '../context/TemperatureMonitorContext';
import { getRelativeTime } from '../utils/timeUtils';

export default function LiveTemperatureCard() {
  const { currentReading, isLoading, lastRefreshTime } = useTemperatureMonitor();
  const [animatedTemp, setAnimatedTemp] = useState(0);
  const [isPulsing, setIsPulsing] = useState(false);

  const temperature = currentReading?.temperature ?? 0;
  const source = currentReading?.source ?? 'ESP32';
  const hardwareStatus = currentReading?.hardwareStatus ?? 'disconnected';
  const isHighTemp = temperature > 24;

  // Animate temperature value changes
  useEffect(() => {
    if (animatedTemp === temperature) return;

    setIsPulsing(true);
    const duration = 800;
    const steps = 30;
    const stepTime = duration / steps;
    const increment = (temperature - animatedTemp) / steps;
    let current = animatedTemp;
    let step = 0;

    const interval = setInterval(() => {
      step++;
      current += increment;
      if (step >= steps) {
        setAnimatedTemp(temperature);
        clearInterval(interval);
        setTimeout(() => setIsPulsing(false), 300);
      } else {
        setAnimatedTemp(Math.round(current * 10) / 10);
      }
    }, stepTime);

    return () => clearInterval(interval);
  }, [temperature]);

  // Get temperature display color
  const getTempColor = () => {
    if (temperature <= 18) return 'from-cyan-400 to-blue-500';
    if (temperature <= 24) return 'from-emerald-400 to-green-500';
    if (temperature <= 30) return 'from-amber-400 to-orange-500';
    return 'from-red-400 to-red-600';
  };

  const getStatusBg = () => {
    if (temperature <= 24) return 'bg-emerald-500/10 border-emerald-500/20';
    return 'bg-red-500/10 border-red-500/20';
  };

  const getStatusText = () => {
    if (temperature <= 24) return 'text-emerald-400';
    return 'text-red-400';
  };

  // Circular gauge percentage (0-50°C range)
  const gaugePercent = Math.min(Math.max((temperature / 50) * 100, 0), 100);
  const circumference = 2 * Math.PI * 70;
  const strokeDashoffset = circumference - (gaugePercent / 100) * circumference;

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800/90 to-slate-900/90 border border-slate-700/50 shadow-xl backdrop-blur-sm">
      {/* Background glow effect */}
      <div
        className={`absolute inset-0 opacity-10 transition-opacity duration-1000 ${
          isHighTemp
            ? 'bg-radial-[at_50%_30%] from-red-500 to-transparent'
            : 'bg-radial-[at_50%_30%] from-emerald-500 to-transparent'
        }`}
        style={{ opacity: isPulsing ? 0.2 : 0.1 }}
      />

      <div className="relative p-6 sm:p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            {isHighTemp ? (
              <ThermometerSun className="w-5 h-5 text-red-400" />
            ) : (
              <Thermometer className="w-5 h-5 text-emerald-400" />
            )}
            <h2 className="text-lg font-semibold text-white">Live Temperature</h2>
          </div>
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border ${getStatusBg()}`}>
            <div className={`w-2 h-2 rounded-full ${temperature <= 24 ? 'bg-emerald-400' : 'bg-red-400'} animate-pulse`} />
            <span className={`text-xs font-medium ${getStatusText()}`}>
              {temperature <= 24 ? '✅ Normal' : '⚠ High Temp'}
            </span>
          </div>
        </div>

        {/* Temperature Gauge */}
        <div className="flex flex-col items-center mb-6">
          <div className="relative w-48 h-48 sm:w-56 sm:h-56">
            {/* SVG Gauge */}
            <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
              {/* Background circle */}
              <circle
                cx="80"
                cy="80"
                r="70"
                fill="none"
                stroke="rgba(148, 163, 184, 0.1)"
                strokeWidth="8"
              />
              {/* Temperature arc */}
              <circle
                cx="80"
                cy="80"
                r="70"
                fill="none"
                stroke={`url(#tempGradient)`}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-1000 ease-out"
              />
              {/* Threshold marker at 24°C */}
              <circle
                cx="80"
                cy="80"
                r="70"
                fill="none"
                stroke="rgba(239, 68, 68, 0.3)"
                strokeWidth="8"
                strokeDasharray={`${(24/50) * circumference} ${circumference}`}
                strokeDashoffset="0"
              />
              <defs>
                <linearGradient id="tempGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={temperature <= 24 ? '#34d399' : '#fbbf24'} />
                  <stop offset="100%" stopColor={temperature <= 24 ? '#22c55e' : '#ef4444'} />
                </linearGradient>
              </defs>
            </svg>

            {/* Center text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span
                className={`text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r ${getTempColor()} transition-all duration-500 ${
                  isPulsing ? 'scale-110' : 'scale-100'
                }`}
                style={{ transition: 'transform 0.3s ease' }}
              >
                {animatedTemp.toFixed(1)}
              </span>
              <span className="text-slate-400 text-sm mt-1">°Celsius</span>
            </div>
          </div>
        </div>

        {/* Status Info Grid */}
        <div className="grid grid-cols-2 gap-3">
          {/* Data Source */}
          <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-700/30">
            <div className="flex items-center gap-1.5 mb-1">
              {source === 'ESP32' ? (
                <Radio className="w-3.5 h-3.5 text-blue-400" />
              ) : (
                <CloudSun className="w-3.5 h-3.5 text-amber-400" />
              )}
              <span className="text-xs text-slate-400">Data Source</span>
            </div>
            <p className="text-sm font-medium text-white">
              {source === 'ESP32' ? 'ESP32 Sensor' : 'OpenWeather'}
            </p>
          </div>

          {/* Last Updated */}
          <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-700/30">
            <div className="flex items-center gap-1.5 mb-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs text-slate-400">Last Updated</span>
            </div>
            <p className="text-sm font-medium text-white">
              {getRelativeTime(lastRefreshTime)}
            </p>
          </div>
        </div>

        {/* Hardware Status Bar */}
        <div className={`mt-4 flex items-center gap-2 px-4 py-3 rounded-xl border ${
          hardwareStatus === 'connected'
            ? 'bg-emerald-500/5 border-emerald-500/20'
            : 'bg-amber-500/5 border-amber-500/20'
        }`}>
          <div className={`w-2.5 h-2.5 rounded-full ${
            hardwareStatus === 'connected' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
          }`} />
          <span className={`text-sm font-medium ${
            hardwareStatus === 'connected' ? 'text-emerald-400' : 'text-amber-400'
          }`}>
            {hardwareStatus === 'connected'
              ? '✅ Hardware Connected – Live ESP32 Data'
              : '⚠ Hardware Disconnected – Showing OpenWeather Data'}
          </span>
          <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ml-auto ${
            isPulsing ? 'animate-spin' : ''
          }`} />
        </div>
      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-slate-900/80 flex items-center justify-center rounded-2xl">
          <div className="flex flex-col items-center gap-3">
            <RefreshCw className="w-8 h-8 text-blue-400 animate-spin" />
            <span className="text-sm text-slate-300">Connecting to system...</span>
          </div>
        </div>
      )}
    </div>
  );
}

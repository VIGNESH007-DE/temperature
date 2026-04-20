// ============================================
// Dashboard Header Component
// ============================================

import { Thermometer, Wifi, WifiOff } from 'lucide-react';
import { useTemperatureMonitor } from '../context/TemperatureMonitorContext';

export default function Header() {
  const { isConnected } = useTemperatureMonitor();

  return (
    <header className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700/50 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/25">
                <Thermometer className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-slate-900 animate-pulse" />
            </div>
            <div>
              <h1 className="text-lg sm:text-2xl font-bold text-white tracking-tight">
                Vehicle Temp Monitor
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 hidden sm:block">
                Real-time temperature monitoring system
              </p>
            </div>
          </div>

          {/* Connection Status */}
          <div className="flex items-center gap-2">
            {isConnected ? (
              <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-full px-3 py-1.5 sm:px-4 sm:py-2">
                <Wifi className="w-4 h-4 text-green-400" />
                <span className="text-xs sm:text-sm font-medium text-green-400">Connected</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-full px-3 py-1.5 sm:px-4 sm:py-2">
                <WifiOff className="w-4 h-4 text-red-400" />
                <span className="text-xs sm:text-sm font-medium text-red-400">Offline</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

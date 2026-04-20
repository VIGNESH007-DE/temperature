// ============================================
// Stats Cards Component
// ============================================
// Displays summary statistics including min/max/avg
// temperatures, total readings, and alert count.

import {
  TrendingUp,
  TrendingDown,
  Activity,
  AlertTriangle,
} from 'lucide-react';
import { useTemperatureMonitor } from '../context/TemperatureMonitorContext';

export default function StatsCards() {
  const { history, currentReading } = useTemperatureMonitor();

  // Calculate statistics from history
  const temps = history.map((r) => r.temperature);
  const minTemp = temps.length > 0 ? Math.min(...temps) : 0;
  const maxTemp = temps.length > 0 ? Math.max(...temps) : 0;
  const avgTemp = temps.length > 0
    ? Math.round((temps.reduce((a, b) => a + b, 0) / temps.length) * 10) / 10
    : 0;
  const alertCount = temps.filter((t) => t > 24).length;
  // Count by source type (available for future use)
  history.filter((r) => r.source === 'ESP32').length;
  history.filter((r) => r.source === 'OpenWeather').length;

  const stats = [
    {
      label: 'Current',
      value: currentReading ? `${currentReading.temperature}°C` : '--°C',
      icon: Activity,
      color: currentReading && currentReading.temperature > 24 ? 'text-red-400' : 'text-emerald-400',
      bgColor: currentReading && currentReading.temperature > 24
        ? 'from-red-500/10 to-red-500/5 border-red-500/20'
        : 'from-emerald-500/10 to-emerald-500/5 border-emerald-500/20',
    },
    {
      label: 'Highest',
      value: `${maxTemp}°C`,
      icon: TrendingUp,
      color: 'text-orange-400',
      bgColor: 'from-orange-500/10 to-orange-500/5 border-orange-500/20',
    },
    {
      label: 'Lowest',
      value: `${minTemp}°C`,
      icon: TrendingDown,
      color: 'text-cyan-400',
      bgColor: 'from-cyan-500/10 to-cyan-500/5 border-cyan-500/20',
    },
    {
      label: 'Average',
      value: `${avgTemp}°C`,
      icon: Activity,
      color: 'text-blue-400',
      bgColor: 'from-blue-500/10 to-blue-500/5 border-blue-500/20',
    },
    {
      label: 'Alerts',
      value: alertCount.toString(),
      icon: AlertTriangle,
      color: alertCount > 0 ? 'text-red-400' : 'text-slate-400',
      bgColor: alertCount > 0
        ? 'from-red-500/10 to-red-500/5 border-red-500/20'
        : 'from-slate-500/10 to-slate-500/5 border-slate-500/20',
    },
    {
      label: 'Total Readings',
      value: history.length.toString(),
      icon: Activity,
      color: 'text-purple-400',
      bgColor: 'from-purple-500/10 to-purple-500/5 border-purple-500/20',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={`rounded-xl bg-gradient-to-br ${stat.bgColor} border p-3 sm:p-4 transition-all duration-200 hover:scale-[1.02]`}
        >
          <div className="flex items-center gap-1.5 mb-2">
            <stat.icon className={`w-3.5 h-3.5 ${stat.color}`} />
            <span className="text-xs text-slate-400 font-medium">{stat.label}</span>
          </div>
          <p className={`text-xl sm:text-2xl font-bold ${stat.color}`}>
            {stat.value}
          </p>
        </div>
      ))}
    </div>
  );
}

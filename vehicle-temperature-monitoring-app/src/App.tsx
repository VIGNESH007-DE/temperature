// ============================================
// Vehicle Temperature Monitor - Main App
// ============================================
// A comprehensive real-time vehicle temperature monitoring
// system with Firebase integration, ESP32 hardware detection,
// OpenWeather API fallback, EmailJS alerts, and Chart.js
// temperature history visualization.

import { TemperatureMonitorProvider } from './context/TemperatureMonitorContext';
import Header from './components/Header';
import LiveTemperatureCard from './components/LiveTemperatureCard';
import EmailSetup from './components/EmailSetup';
import TemperatureChart from './components/TemperatureChart';
import HistoryTable from './components/HistoryTable';
import StatsCards from './components/StatsCards';
import NotificationToast from './components/NotificationToast';

function Dashboard() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/3 rounded-full blur-3xl" />
      </div>

      {/* Notification Toast */}
      <NotificationToast />

      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Stats Cards */}
        <div className="mb-6">
          <StatsCards />
        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Temperature Card */}
          <div className="lg:col-span-2 space-y-6">
            <LiveTemperatureCard />
            <TemperatureChart />
          </div>

          {/* Right Column - Email & Info */}
          <div className="space-y-6">
            <EmailSetup />

            {/* Quick Info Card */}
            <div className="rounded-2xl bg-gradient-to-br from-slate-800/90 to-slate-900/90 border border-slate-700/50 shadow-xl backdrop-blur-sm p-6">
              <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                <span className="text-lg">📋</span> System Info
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Alert Threshold</span>
                  <span className="text-white font-medium">24°C</span>
                </div>
                <div className="border-t border-slate-700/30" />
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Hardware Timeout</span>
                  <span className="text-white font-medium">30 seconds</span>
                </div>
                <div className="border-t border-slate-700/30" />
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Auto Refresh</span>
                  <span className="text-white font-medium">10 seconds</span>
                </div>
                <div className="border-t border-slate-700/30" />
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Alert Cooldown</span>
                  <span className="text-white font-medium">5 minutes</span>
                </div>
                <div className="border-t border-slate-700/30" />
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Data Sources</span>
                  <span className="text-white font-medium">ESP32 / OpenWeather</span>
                </div>
                <div className="border-t border-slate-700/30" />
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Notifications</span>
                  <span className="text-white font-medium">EmailJS</span>
                </div>
              </div>
            </div>

            {/* ESP32 Setup Instructions */}
            <div className="rounded-2xl bg-gradient-to-br from-blue-500/5 to-blue-600/5 border border-blue-500/20 shadow-xl p-6">
              <h3 className="text-base font-semibold text-blue-300 mb-3 flex items-center gap-2">
                <span className="text-lg">🔧</span> ESP32 Setup
              </h3>
              <div className="text-xs text-slate-400 space-y-2">
                <p>Configure your ESP32 to write to Firebase:</p>
                <div className="bg-slate-800/80 rounded-lg p-3 font-mono text-blue-300/80 text-[10px] leading-relaxed overflow-x-auto">
                  <pre>{`// ESP32 Firebase Path:
/vehicleMonitor/
  currentTemp: 25.5
  lastUpdate: 1700000000000
  driverEmail: "user@email.com"
  history/
    {pushId}:
      temperature: 25.5
      timestamp: 1700000000000
      source: "ESP32"
      date: "Nov 15, 2024"
      time: "10:30:00 AM"`}</pre>
                </div>
                <p className="text-slate-500 mt-2">
                  ESP32 should update <code className="text-blue-400/60">lastUpdate</code> every
                  ~10 seconds with the current Unix timestamp in milliseconds.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* History Table - Full Width */}
        <div className="mt-6">
          <HistoryTable />
        </div>

        {/* Footer */}
        <footer className="mt-8 pb-6 text-center">
          <p className="text-xs text-slate-500">
            Vehicle Temperature Monitoring System • Firebase + ESP32 + OpenWeather + EmailJS
          </p>
          <p className="text-xs text-slate-600 mt-1">
            Configure Firebase, OpenWeather API key, and EmailJS credentials in the config files
          </p>
        </footer>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <TemperatureMonitorProvider>
      <Dashboard />
    </TemperatureMonitorProvider>
  );
}

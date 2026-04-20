// ============================================
// Email Setup Component
// ============================================
// Allows the driver to enter their email address
// for receiving high temperature alerts via EmailJS.

import { useState, useEffect } from 'react';
import { Mail, Save, CheckCircle, AlertCircle, Bell, BellRing } from 'lucide-react';
import { useTemperatureMonitor } from '../context/TemperatureMonitorContext';

export default function EmailSetup() {
  const { driverEmail, setDriverEmail, currentReading } = useTemperatureMonitor();
  const [emailInput, setEmailInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState('');

  // Sync with saved email
  useEffect(() => {
    if (driverEmail) {
      setEmailInput(driverEmail);
    }
  }, [driverEmail]);

  // Validate email format
  const isValidEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  // Handle save email
  const handleSave = async () => {
    setError('');

    if (!emailInput.trim()) {
      setError('Please enter an email address');
      return;
    }

    if (!isValidEmail(emailInput)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsSaving(true);
    try {
      await setDriverEmail(emailInput.trim());
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch {
      setError('Failed to save email. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const isHighTemp = (currentReading?.temperature ?? 0) > 24;

  return (
    <div className="rounded-2xl bg-gradient-to-br from-slate-800/90 to-slate-900/90 border border-slate-700/50 shadow-xl backdrop-blur-sm p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {isHighTemp ? (
            <BellRing className="w-5 h-5 text-red-400 animate-bounce" />
          ) : (
            <Bell className="w-5 h-5 text-blue-400" />
          )}
          <h2 className="text-lg font-semibold text-white">Email Alerts</h2>
        </div>
        {driverEmail && (
          <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-2.5 py-1">
            <CheckCircle className="w-3 h-3 text-emerald-400" />
            <span className="text-xs text-emerald-400">Active</span>
          </div>
        )}
      </div>

      {/* Description */}
      <p className="text-sm text-slate-400 mb-4">
        Receive an email alert when the vehicle temperature exceeds 24°C.
      </p>

      {/* Email Input */}
      <div className="space-y-3">
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="email"
            value={emailInput}
            onChange={(e) => {
              setEmailInput(e.target.value);
              setError('');
              setSaveSuccess(false);
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            placeholder="driver@example.com"
            className="w-full pl-10 pr-4 py-2.5 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 text-sm transition-all"
          />
        </div>

        {/* Error message */}
        {error && (
          <div className="flex items-center gap-1.5 text-red-400 text-xs">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Success message */}
        {saveSuccess && (
          <div className="flex items-center gap-1.5 text-emerald-400 text-xs">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Email saved successfully! Alerts are now active.</span>
          </div>
        )}

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={isSaving || !emailInput.trim()}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white rounded-xl text-sm font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 active:scale-[0.98]"
        >
          {isSaving ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>{driverEmail ? 'Update Email' : 'Save Email'}</span>
            </>
          )}
        </button>
      </div>

      {/* Alert Info */}
      <div className="mt-4 p-3 bg-amber-500/5 border border-amber-500/15 rounded-xl">
        <p className="text-xs text-amber-400/80">
          <strong className="text-amber-400">Alert Threshold:</strong> Temperature &gt; 24°C<br />
          <strong className="text-amber-400">Cooldown:</strong> 5 minutes between alerts<br />
          <strong className="text-amber-400">EmailJS:</strong> Configure credentials to enable
        </p>
      </div>
    </div>
  );
}

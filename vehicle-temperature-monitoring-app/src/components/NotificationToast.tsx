// ============================================
// Notification Toast Component
// ============================================
// Displays toast notifications for alerts and status changes.

import { useEffect, useState } from 'react';
import { CheckCircle, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { useTemperatureMonitor } from '../context/TemperatureMonitorContext';
const iconMap = {
  success: CheckCircle,
  warning: AlertTriangle,
  error: AlertCircle,
  info: Info,
};

const styleMap = {
  success: {
    bg: 'bg-emerald-500/10 border-emerald-500/30',
    icon: 'text-emerald-400',
    text: 'text-emerald-300',
  },
  warning: {
    bg: 'bg-amber-500/10 border-amber-500/30',
    icon: 'text-amber-400',
    text: 'text-amber-300',
  },
  error: {
    bg: 'bg-red-500/10 border-red-500/30',
    icon: 'text-red-400',
    text: 'text-red-300',
  },
  info: {
    bg: 'bg-blue-500/10 border-blue-500/30',
    icon: 'text-blue-400',
    text: 'text-blue-300',
  },
};

export default function NotificationToast() {
  const { notification, dismissNotification } = useTemperatureMonitor();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (notification.visible) {
      // Small delay to trigger animation
      requestAnimationFrame(() => setIsVisible(true));
    } else {
      setIsVisible(false);
    }
  }, [notification.visible]);

  if (!notification.visible && !isVisible) return null;

  const Icon = iconMap[notification.type];
  const styles = styleMap[notification.type];

  return (
    <div
      className={`fixed top-4 right-4 z-50 max-w-sm w-full transition-all duration-300 ${
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      }`}
    >
      <div className={`flex items-start gap-3 p-4 rounded-xl border backdrop-blur-lg shadow-2xl ${styles.bg}`}>
        <Icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${styles.icon}`} />
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium ${styles.text}`}>
            {notification.message}
          </p>
        </div>
        <button
          onClick={dismissNotification}
          className="flex-shrink-0 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ============================================
// Temperature Monitor Context & Provider
// ============================================
// This is the core of the application. It:
// 1. Listens to Firebase for ESP32 temperature data
// 2. Detects hardware connection status (30s threshold)
// 3. Falls back to OpenWeather API when hardware is disconnected
// 4. Stores temperature history in Firebase
// 5. Triggers email alerts when temperature > 24°C
// 6. Auto-refreshes every 10 seconds

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  type ReactNode,
} from 'react';
import {
  ref,
  onValue,
  set,
  push,
  off,
  get,
} from 'firebase/database';
import { database } from '../config/firebase';
import { fetchWeatherTemperature } from '../utils/weatherApi';
import { isWithinThreshold, formatDate, formatTime } from '../utils/timeUtils';
import emailjs from '@emailjs/browser';
import { EMAILJS_CONFIG, getAlertEmailBody } from '../config/emailjs';
import type {
  TemperatureRecord,
  TemperatureReading,
  DataSource,
  HardwareStatus,
  NotificationState,
} from '../types';

// ============================================
// Constants
// ============================================
const HARDWARE_TIMEOUT_SECONDS = 30;  // 30s threshold for hardware disconnect
const AUTO_REFRESH_INTERVAL = 10000;   // 10 seconds auto refresh
const HIGH_TEMP_THRESHOLD = 24;        // Alert threshold in Celsius
const HISTORY_FETCH_LIMIT = 50;        // Max history records to fetch
const ALERT_COOLDOWN_MS = 300000;      // 5 minutes between alert emails

// ============================================
// Context Types
// ============================================
interface TemperatureMonitorContextType {
  currentReading: TemperatureReading | null;
  history: TemperatureRecord[];
  hardwareStatus: HardwareStatus;
  driverEmail: string;
  setDriverEmail: (email: string) => void;
  notification: NotificationState;
  dismissNotification: () => void;
  isConnected: boolean;
  isLoading: boolean;
  lastRefreshTime: number;
}

const TemperatureMonitorContext = createContext<TemperatureMonitorContextType | null>(null);

// ============================================
// Custom Hook
// ============================================
export function useTemperatureMonitor() {
  const context = useContext(TemperatureMonitorContext);
  if (!context) {
    throw new Error('useTemperatureMonitor must be used within TemperatureMonitorProvider');
  }
  return context;
}

// ============================================
// Provider Component
// ============================================
export function TemperatureMonitorProvider({ children }: { children: ReactNode }) {
  // State
  const [currentReading, setCurrentReading] = useState<TemperatureReading | null>(null);
  const [history, setHistory] = useState<TemperatureRecord[]>([]);
  const [hardwareStatus, setHardwareStatus] = useState<HardwareStatus>('disconnected');
  const [driverEmail, setDriverEmailState] = useState<string>('');
  const [notification, setNotification] = useState<NotificationState>({
    type: 'info',
    message: '',
    visible: false,
  });
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [lastRefreshTime, setLastRefreshTime] = useState(Date.now());

  // Refs for managing intervals and preventing duplicate alerts
  const lastAlertTimeRef = useRef<number>(0);
  const autoRefreshRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hardwareCheckRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const firebaseListenerRef = useRef<ReturnType<typeof onValue> | null>(null);
  const isInitialLoad = useRef(true);

  // ============================================
  // Show Notification
  // ============================================
  const showNotification = useCallback((type: NotificationState['type'], message: string) => {
    setNotification({ type, message, visible: true });
    setTimeout(() => {
      setNotification(prev => ({ ...prev, visible: false }));
    }, 5000);
  }, []);

  const dismissNotification = useCallback(() => {
    setNotification(prev => ({ ...prev, visible: false }));
  }, []);

  // ============================================
  // Save Temperature Record to Firebase History
  // ============================================
  const saveHistoryRecord = useCallback(async (
    temperature: number,
    source: DataSource
  ) => {
    try {
      const timestamp = Date.now();
      const record = {
        temperature,
        timestamp,
        date: formatDate(timestamp),
        time: formatTime(timestamp),
        source,
      };

      const historyRef = ref(database, 'vehicleMonitor/history');
      await push(historyRef, record);

      // Also update current temperature in Firebase
      const currentRef = ref(database, 'vehicleMonitor/currentTemp');
      const lastUpdateRef = ref(database, 'vehicleMonitor/lastUpdate');
      await set(currentRef, temperature);
      if (source === 'OpenWeather') {
        await set(lastUpdateRef, timestamp);
      }
    } catch (error) {
      console.error('Failed to save history record:', error);
    }
  }, []);

  // ============================================
  // Send Email Alert
  // ============================================
  const sendEmailAlert = useCallback(async (temperature: number, source: DataSource) => {
    if (!driverEmail) return;

    const now = Date.now();
    // Cooldown to prevent spam
    if (now - lastAlertTimeRef.current < ALERT_COOLDOWN_MS) return;

    try {
      lastAlertTimeRef.current = now;

      await emailjs.send(
        EMAILJS_CONFIG.SERVICE_ID,
        EMAILJS_CONFIG.TEMPLATE_ID,
        {
          to_email: driverEmail,
          temperature: temperature.toString(),
          source,
          message: getAlertEmailBody(temperature, source),
          alert_type: temperature > 30 ? 'CRITICAL' : 'WARNING',
        },
        EMAILJS_CONFIG.PUBLIC_KEY
      );

      showNotification('warning', `Alert email sent to ${driverEmail}`);
    } catch (error) {
      console.error('Failed to send email alert:', error);
      // Don't show error to user for demo - just log it
      console.warn('EmailJS not configured. Configure EMAILJS_CONFIG to enable email alerts.');
    }
  }, [driverEmail, showNotification]);

  // ============================================
  // Update Temperature Reading
  // ============================================
  const updateReading = useCallback(async (
    temperature: number,
    source: DataSource,
    status: HardwareStatus,
    saveHistory: boolean = true
  ) => {
    const reading: TemperatureReading = {
      temperature,
      timestamp: Date.now(),
      source,
      hardwareStatus: status,
    };

    setCurrentReading(reading);
    setHardwareStatus(status);
    setLastRefreshTime(Date.now());

    if (saveHistory) {
      await saveHistoryRecord(temperature, source);
    }

    // Check for high temperature alert
    if (temperature > HIGH_TEMP_THRESHOLD) {
      await sendEmailAlert(temperature, source);
    }

    setIsLoading(false);
  }, [saveHistoryRecord, sendEmailAlert]);

  // ============================================
  // Fetch Weather Data (Fallback)
  // ============================================
  const fetchFallbackWeather = useCallback(async () => {
    try {
      const weatherData = await fetchWeatherTemperature();
      await updateReading(
        weatherData.temperature,
        'OpenWeather',
        'disconnected'
      );
    } catch (error) {
      console.error('Failed to fetch weather fallback:', error);
    }
  }, [updateReading]);

  // ============================================
  // Save Driver Email to Firebase
  // ============================================
  const setDriverEmail = useCallback(async (email: string) => {
    setDriverEmailState(email);
    try {
      const emailRef = ref(database, 'vehicleMonitor/driverEmail');
      await set(emailRef, email);
    } catch (error) {
      console.error('Failed to save driver email:', error);
    }
  }, []);

  // ============================================
  // Load Driver Email from Firebase
  // ============================================
  useEffect(() => {
    const emailRef = ref(database, 'vehicleMonitor/driverEmail');
    get(emailRef).then((snapshot) => {
      if (snapshot.exists()) {
        setDriverEmailState(snapshot.val());
      }
    }).catch((error) => {
      console.error('Failed to load driver email:', error);
    });
  }, []);

  // ============================================
  // Load History from Firebase
  // ============================================
  const loadHistory = useCallback(async () => {
    try {
      const historyRef = ref(database, 'vehicleMonitor/history');
      const snapshot = await get(historyRef);

      if (snapshot.exists()) {
        const data = snapshot.val();
        const records: TemperatureRecord[] = Object.entries(data).map(
          ([key, value]: [string, any]) => ({
            id: key,
            temperature: value.temperature,
            timestamp: value.timestamp,
            date: value.date,
            time: value.time,
            source: value.source,
          })
        );

        // Sort by timestamp descending and limit
        records.sort((a, b) => b.timestamp - a.timestamp);
        setHistory(records.slice(0, HISTORY_FETCH_LIMIT));
      }
    } catch (error) {
      console.error('Failed to load history:', error);
    }
  }, []);

  // ============================================
  // Firebase Listener for ESP32 Data
  // ============================================
  useEffect(() => {
    const sensorRef = ref(database, 'vehicleMonitor');

    const unsubscribe = onValue(sensorRef, async (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        const currentTemp = data.currentTemp;
        const lastUpdate = data.lastUpdate;

        if (currentTemp !== undefined && lastUpdate !== undefined) {
          setIsConnected(true);

          const isHardwareAlive = isWithinThreshold(lastUpdate, HARDWARE_TIMEOUT_SECONDS);

          if (isHardwareAlive) {
            // Hardware is connected and sending data
            await updateReading(
              currentTemp,
              'ESP32',
              'connected',
              !isInitialLoad.current
            );
            isInitialLoad.current = false;
          } else {
            // Hardware data exists but stale - use weather fallback
            await fetchFallbackWeather();
          }
        } else {
          // No sensor data - use weather fallback
          setIsConnected(true);
          await fetchFallbackWeather();
        }

        // Load history
        await loadHistory();
      } else {
        // No Firebase data at all
        setIsConnected(true);
        setIsLoading(false);
        // Use weather data as fallback
        await fetchFallbackWeather();
      }
    }, (error) => {
      console.error('Firebase connection error:', error);
      setIsConnected(false);
      setIsLoading(false);
      // Still try to get weather data
      fetchFallbackWeather();
    });

    firebaseListenerRef.current = unsubscribe;

    return () => {
      if (firebaseListenerRef.current) {
        off(sensorRef);
      }
    };
  }, [updateReading, fetchFallbackWeather, loadHistory]);

  // ============================================
  // Hardware Status Check (every 5 seconds)
  // ============================================
  useEffect(() => {
    hardwareCheckRef.current = setInterval(async () => {
      try {
        const lastUpdateRef = ref(database, 'vehicleMonitor/lastUpdate');
        const snapshot = await get(lastUpdateRef);

        if (snapshot.exists()) {
          const lastUpdate = snapshot.val();
          const isAlive = isWithinThreshold(lastUpdate, HARDWARE_TIMEOUT_SECONDS);

          if (!isAlive && hardwareStatus === 'connected') {
            // Hardware just disconnected - switch to weather
            showNotification('warning', '⚠ Hardware disconnected – Switching to weather data');
            await fetchFallbackWeather();
          }
        }
      } catch (error) {
        console.error('Hardware check failed:', error);
      }
    }, 5000);

    return () => {
      if (hardwareCheckRef.current) {
        clearInterval(hardwareCheckRef.current);
      }
    };
  }, [hardwareStatus, fetchFallbackWeather, showNotification]);

  // ============================================
  // Auto Refresh (every 10 seconds)
  // ============================================
  useEffect(() => {
    autoRefreshRef.current = setInterval(async () => {
      if (hardwareStatus === 'disconnected') {
        await fetchFallbackWeather();
      }
      await loadHistory();
    }, AUTO_REFRESH_INTERVAL);

    return () => {
      if (autoRefreshRef.current) {
        clearInterval(autoRefreshRef.current);
      }
    };
  }, [hardwareStatus, fetchFallbackWeather, loadHistory]);

  // ============================================
  // Context Value
  // ============================================
  const contextValue: TemperatureMonitorContextType = {
    currentReading,
    history,
    hardwareStatus,
    driverEmail,
    setDriverEmail,
    notification,
    dismissNotification,
    isConnected,
    isLoading,
    lastRefreshTime,
  };

  return (
    <TemperatureMonitorContext.Provider value={contextValue}>
      {children}
    </TemperatureMonitorContext.Provider>
  );
}

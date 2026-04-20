// ============================================
// Type Definitions for Vehicle Temperature Monitor
// ============================================

/** Represents the source of temperature data */
export type DataSource = 'ESP32' | 'OpenWeather';

/** Hardware connection status */
export type HardwareStatus = 'connected' | 'disconnected';

/** A single temperature history record */
export interface TemperatureRecord {
  id: string;
  temperature: number;
  timestamp: number;
  date: string;       // Formatted date string
  time: string;       // Formatted time string
  source: DataSource;
}

/** Current temperature reading */
export interface TemperatureReading {
  temperature: number;
  timestamp: number;
  source: DataSource;
  hardwareStatus: HardwareStatus;
}

/** Firebase data structure from ESP32 */
export interface FirebaseSensorData {
  currentTemp: number;
  lastUpdate: number;
}

/** Notification state */
export interface NotificationState {
  type: 'success' | 'warning' | 'error' | 'info';
  message: string;
  visible: boolean;
}

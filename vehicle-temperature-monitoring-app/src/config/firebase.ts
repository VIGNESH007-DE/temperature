// ============================================
// Firebase Configuration
// ============================================
// Replace the placeholder values below with your actual Firebase project config.
// You can find these in: Firebase Console > Project Settings > General > Your apps > SDK setup and configuration
//
// Firebase Realtime Database Structure expected:
// /vehicleMonitor/
//   currentTemp: number (temperature in Celsius from ESP32)
//   lastUpdate: number (Unix timestamp in milliseconds from ESP32)
//   driverEmail: string (driver's email for notifications)
//   history/
//     {pushId}:
//       temperature: number
//       timestamp: number
//       source: "ESP32" | "OpenWeather"
//       date: string (formatted date)
//       time: string (formatted time)

import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT-default-rtdb.firebaseio.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Realtime Database
export const database = getDatabase(app);

export default app;

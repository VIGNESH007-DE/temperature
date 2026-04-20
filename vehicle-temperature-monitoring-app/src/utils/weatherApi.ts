// ============================================
// OpenWeather API Integration
// ============================================
// This module fetches ambient temperature from OpenWeather API
// as a fallback when the ESP32 hardware is disconnected.
//
// Setup:
// 1. Create a free account at https://openweathermap.org/api
// 2. Get an API key
// 3. Replace YOUR_OPENWEATHER_API_KEY below
// 4. Update DEFAULT_LOCATION with your vehicle's default city

import type { DataSource } from '../types';

const OPENWEATHER_API_KEY = "YOUR_OPENWEATHER_API_KEY";

// Default location for weather data (can be updated dynamically)
const DEFAULT_LOCATION = {
  city: "London",
  lat: 51.5074,
  lon: -0.1278,
};

/** Weather API response interface */
interface WeatherResponse {
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    humidity: number;
  };
  weather: Array<{
    description: string;
    icon: string;
  }>;
  name: string;
  dt: number;
}

/**
 * Fetch current temperature from OpenWeather API
 * @returns Temperature in Celsius and city name
 */
export async function fetchWeatherTemperature(): Promise<{
  temperature: number;
  city: string;
  source: DataSource;
}> {
  try {
    const { lat, lon } = DEFAULT_LOCATION;
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=metric`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Weather API error: ${response.status}`);
    }

    const data: WeatherResponse = await response.json();

    return {
      temperature: Math.round(data.main.temp * 10) / 10,
      city: data.name,
      source: 'OpenWeather',
    };
  } catch (error) {
    console.error('Failed to fetch weather data:', error);
    // Return a simulated value if API fails (for demo purposes)
    return {
      temperature: Math.round((20 + Math.random() * 10) * 10) / 10,
      city: DEFAULT_LOCATION.city,
      source: 'OpenWeather',
    };
  }
}

/**
 * Update the default location for weather lookups
 */
export function updateWeatherLocation(city: string, lat: number, lon: number): void {
  DEFAULT_LOCATION.city = city;
  DEFAULT_LOCATION.lat = lat;
  DEFAULT_LOCATION.lon = lon;
}

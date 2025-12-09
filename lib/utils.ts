import { SiteStatus, FieldSite, WeatherApiResponse } from '@/types/weather';

/**
 * Calculates the Field Safety Index based on temperature and wind speed.
 * 
 * Safe: Temp > -20°C AND Wind < 40km/h
 * Caution: Temp between -20°C and -30°C OR Wind 40-60km/h
 * Hazard: Temp < -30°C OR Wind > 60km/h
 */
export function calculateSiteStatus(temperature: number, windSpeed: number): SiteStatus {
  // Hazard conditions (highest priority)
  if (temperature < -30 || windSpeed > 60) {
    return 'Hazard';
  }

  // Caution conditions
  if ((temperature >= -30 && temperature <= -20) || (windSpeed >= 40 && windSpeed <= 60)) {
    return 'Caution';
  }

  // Safe conditions (temp > -20°C AND wind < 40km/h)
  return 'Safe';
}

/**
 * Returns the appropriate color classes for a given site status.
 */
export function getStatusColors(status: SiteStatus): {
  bg: string;
  text: string;
  border: string;
  badge: string;
  glow: string;
  accent: string;
  pulseClass: string;
} {
  switch (status) {
    case 'Safe':
      return {
        bg: 'bg-emerald-500/10',
        text: 'text-emerald-400',
        border: 'border-emerald-500/30',
        badge: 'bg-emerald-500',
        glow: 'shadow-emerald-500/20',
        accent: 'border-l-emerald-500',
        pulseClass: '',
      };
    case 'Caution':
      return {
        bg: 'bg-amber-500/10',
        text: 'text-amber-400',
        border: 'border-amber-500/30',
        badge: 'bg-amber-500',
        glow: 'shadow-amber-500/20',
        accent: 'border-l-amber-500',
        pulseClass: 'animate-pulse-caution',
      };
    case 'Hazard':
      return {
        bg: 'bg-rose-500/10',
        text: 'text-rose-400',
        border: 'border-rose-500/30',
        badge: 'bg-rose-600',
        glow: 'shadow-rose-500/20',
        accent: 'border-l-rose-500',
        pulseClass: 'animate-pulse-hazard',
      };
  }
}

/**
 * Fetches weather data for a given field site from Open-Meteo API.
 */
export async function fetchSiteWeather(site: FieldSite): Promise<WeatherApiResponse> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${site.latitude}&longitude=${site.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,precipitation&timezone=auto`;
  
  const response = await fetch(url, {
    next: { revalidate: 0 }, // Disable caching for real-time data
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch weather for ${site.name}: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Formats temperature with unit.
 */
export function formatTemperature(temp: number, unit: string = '°C'): string {
  return `${temp.toFixed(1)}${unit}`;
}

/**
 * Formats wind speed with unit.
 */
export function formatWindSpeed(speed: number, unit: string = 'km/h'): string {
  return `${speed.toFixed(1)} ${unit}`;
}

/**
 * Formats humidity with unit.
 */
export function formatHumidity(humidity: number): string {
  return `${humidity}%`;
}

/**
 * Formats precipitation with unit.
 */
export function formatPrecipitation(precip: number, unit: string = 'mm'): string {
  return `${precip.toFixed(1)} ${unit}`;
}

/**
 * Formats coordinates for display.
 */
export function formatCoordinates(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}°${latDir}, ${Math.abs(lon).toFixed(2)}°${lonDir}`;
}

/**
 * Converts wind direction degrees to cardinal direction.
 */
export function getWindDirection(degrees: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(degrees / 22.5) % 16;
  return directions[index];
}

/**
 * Gets rotation style for wind direction arrow.
 */
export function getWindRotation(degrees: number): string {
  return `rotate(${degrees}deg)`;
}

/**
 * Gets a weather condition description based on current weather data.
 */
export function getWeatherCondition(weather: WeatherApiResponse): string {
  const { temperature_2m, wind_speed_10m, precipitation, relative_humidity_2m } = weather.current;

  if (precipitation > 0) {
    if (temperature_2m < 0) return 'Snow';
    return 'Rain';
  }

  if (wind_speed_10m > 50) return 'Windy';
  if (relative_humidity_2m > 90) return 'Foggy';
  if (temperature_2m < -20) return 'Extreme Cold';
  if (temperature_2m > 30) return 'Hot';

  return 'Clear';
}

/**
 * Utility for combining class names (simplified cn function).
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

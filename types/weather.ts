// Weather data types for Open-Meteo API responses

export interface CurrentWeather {
  time: string;
  interval: number;
  temperature_2m: number;
  relative_humidity_2m: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
  precipitation: number;
}

export interface CurrentUnits {
  time: string;
  interval: string;
  temperature_2m: string;
  relative_humidity_2m: string;
  wind_speed_10m: string;
  wind_direction_10m: string;
  precipitation: string;
}

export interface WeatherApiResponse {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  current_units: CurrentUnits;
  current: CurrentWeather;
}

export type SiteStatus = 'Safe' | 'Caution' | 'Hazard';

export type Theme = 'dark' | 'light';

export interface FieldSite {
  id: string;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
}

export interface SiteWeatherData {
  site: FieldSite;
  weather: WeatherApiResponse | null;
  status: SiteStatus;
  isLoading: boolean;
  error: string | null;
}

// Field site configuration
export const FIELD_SITES: FieldSite[] = [
  {
    id: 'calgary',
    name: 'Calgary',
    description: 'HQ',
    latitude: 51.05,
    longitude: -114.07,
  },
  {
    id: 'fort-mcmurray',
    name: 'Fort McMurray',
    description: 'Field Ops',
    latitude: 56.72,
    longitude: -111.38,
  },
  {
    id: 'vancouver',
    name: 'Vancouver',
    description: 'Coastal Site',
    latitude: 49.28,
    longitude: -123.12,
  },
];

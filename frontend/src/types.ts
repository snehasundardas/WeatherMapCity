export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type Temperature = {
  current: number;
  feelsLike: number;
  min: number;
  max: number;
  units: string;
};

export type Atmosphere = {
  humidity: number;
  pressure: number;
};

export type Wind = {
  speed: number;
  direction?: number | null;
  gust?: number | null;
};

export type Sun = {
  sunrise: string;
  sunset: string;
};

export type Clouds = {
  coveragePercent: number;
};

export type WeatherPayload = {
  city: string;
  country?: string | null;
  coordinates: Coordinates;
  temperature: Temperature;
  atmosphere: Atmosphere;
  wind: Wind;
  sun: Sun;
  clouds: Clouds;
  visibilityInMeters: number;
  timezoneOffsetSeconds: number;
  fetchedAt: string;
  cacheHit: boolean;
  summary: string;
  iconUrl?: string | null;
};







import type { WeatherPayload } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';

const buildUrl = (city: string) => {
  const searchParams = new URLSearchParams({ city });
  const separator = API_BASE_URL.endsWith('/') ? '' : '/';
  return `${API_BASE_URL}${separator}weather?${searchParams.toString()}`;
};

export async function fetchWeather(city: string): Promise<WeatherPayload> {
  const response = await fetch(buildUrl(city));

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.message ?? 'Unable to fetch weather right now.');
  }

  return response.json();
}







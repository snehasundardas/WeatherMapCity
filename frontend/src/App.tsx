import { useMemo, useState } from 'react';

import { fetchWeather } from './api/weatherClient';
import type { WeatherPayload } from './types';
import './style.css';

const formatTemperature = (temp: number, units: string) =>
  Number.isFinite(temp) ? `${temp.toFixed(1)}°${units === 'metric' ? 'C' : 'F'}` : 'n/a';

const formatTime = (value?: string | null) => {
  if (!value) {
    return 'n/a';
  }
  const date = new Date(value);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

function useWeatherState() {
  const [weather, setWeather] = useState<WeatherPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = async (city: string) => {
    try {
      setError(null);
      setLoading(true);
      const payload = await fetchWeather(city);
      setWeather(payload);
    } catch (err) {
      setWeather(null);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return { weather, loading, error, search };
}

function Hero({ data }: { data: WeatherPayload }) {
  const units = data.temperature.units;
  return (
    <section className="hero">
      <div>
        <p className="eyebrow">{data.cacheHit ? 'Cached snapshot' : 'Live from OpenWeather'}</p>
        <h1>
          {data.city} {data.country && <span className="country">({data.country})</span>}
        </h1>
        <p className="updated">Updated {new Date(data.fetchedAt).toLocaleString()}</p>
        <p className="summary">{data.summary}</p>
      </div>
      <div className="temp-block">
        {data.iconUrl && <img src={data.iconUrl} alt={data.summary} className="weather-icon" />}
        <div>
          <p className="temperature">{formatTemperature(data.temperature.current, units)}</p>
          <p className="feel">{`Feels like ${formatTemperature(data.temperature.feelsLike, units)}`}</p>
          <p className="range">
            {formatTemperature(data.temperature.min, units)} / {formatTemperature(data.temperature.max, units)}
          </p>
        </div>
      </div>
    </section>
  );
}

type StatProps = { label: string; value: string; sublabel?: string };

const StatCard = ({ label, value, sublabel }: StatProps) => (
  <div className="stat-card">
    <p className="stat-label">{label}</p>
    <p className="stat-value">{value}</p>
    {sublabel && <p className="stat-sublabel">{sublabel}</p>}
  </div>
);

const useStats = (payload: WeatherPayload | null) =>
  useMemo(() => {
    if (!payload) return [];
    const toKm = payload.visibilityInMeters / 1000;
    return [
      {
        label: 'Humidity',
        value: `${payload.atmosphere.humidity}%`,
        sublabel: 'Relative humidity',
      },
      {
        label: 'Pressure',
        value: `${payload.atmosphere.pressure} hPa`,
        sublabel: 'Sea level',
      },
      {
        label: 'Wind',
        value: `${payload.wind.speed.toFixed(1)} m/s`,
        sublabel: payload.wind.direction ? `${payload.wind.direction}°` : undefined,
      },
      {
        label: 'Cloud cover',
        value: `${payload.clouds.coveragePercent}%`,
        sublabel: 'Total sky cover',
      },
      {
        label: 'Visibility',
        value: `${toKm.toFixed(1)} km`,
        sublabel: `${payload.visibilityInMeters.toLocaleString()} meters`,
      },
      {
        label: 'Sunrise',
        value: formatTime(payload.sun.sunrise),
        sublabel: `Sunset ${formatTime(payload.sun.sunset)}`,
      },
    ];
  }, [payload]);

export default function App() {
  const [city, setCity] = useState('Bengaluru');
  const { weather, loading, error, search } = useWeatherState();
  const stats = useStats(weather);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (city.trim().length === 0) {
      return;
    }
    search(city.trim());
  };

  return (
    <main className="app-shell">
      <form onSubmit={handleSubmit} className="search-card">
        <label htmlFor="city">City</label>
        <div className="search-row">
          <input
            id="city"
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Try London, Bengaluru, San Francisco..."
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Searching…' : 'Search'}
          </button>
        </div>
        <p className="helper">Powered by OpenWeather and cached in Spring Boot</p>
      </form>

      {error && <p className="error">{error}</p>}
      {weather && <Hero data={weather} />}
      {weather && (
        <section className="stats-grid">
          {stats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
          <StatCard
            label="Coordinates"
            value={`${weather.coordinates.latitude.toFixed(2)}, ${weather.coordinates.longitude.toFixed(2)}`}
            sublabel="Lat / Lon"
          />
          <StatCard
            label="Timezone offset"
            value={`${(weather.timezoneOffsetSeconds / 3600).toFixed(1)} h`}
            sublabel="vs UTC"
          />
        </section>
      )}
    </main>
  );
}



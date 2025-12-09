import { useEffect, useMemo, useRef, useState } from 'react';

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

type VoiceAssistantProps = {
  weather: WeatherPayload;
};

function buildNarration(weather: WeatherPayload): string {
  const units = weather.temperature.units === 'metric' ? 'Celsius' : 'Fahrenheit';
  const windUnits = 'meters per second';
  const cityLine = `Here is your detailed weather forecast for ${weather.city}${
    weather.country ? ', ' + weather.country : ''
  }. `;
  const tempLine = `Right now, it is ${weather.temperature.current.toFixed(
    1,
  )} degrees ${units}, and it feels like ${weather.temperature.feelsLike.toFixed(
    1,
  )}. Today you can expect a low of ${weather.temperature.min.toFixed(
    1,
  )} and a high of ${weather.temperature.max.toFixed(1)} degrees. `;
  const summaryLine = weather.summary
    ? `Overall conditions are: ${weather.summary}. `
    : '';
  const humidityPressureLine = `Humidity is around ${weather.atmosphere.humidity} percent, with atmospheric pressure near ${weather.atmosphere.pressure} hectopascals. `;
  const windLine = `Winds are blowing at about ${weather.wind.speed.toFixed(
    1,
  )} ${windUnits}${weather.wind.direction ? ` from ${weather.wind.direction} degrees` : ''}. `;
  const visibilityLine = `Current visibility is roughly ${(weather.visibilityInMeters / 1000).toFixed(
    1,
  )} kilometers. `;
  const sunLine =
    weather.sun.sunrise && weather.sun.sunset
      ? `The sun rises at ${new Date(weather.sun.sunrise).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })} and sets at ${new Date(weather.sun.sunset).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })}. `
      : '';
  const closingLine =
    'Stay prepared and have a great day ahead. This weather briefing was generated just for you.';

  return cityLine + tempLine + summaryLine + humidityPressureLine + windLine + visibilityLine + sunLine + closingLine;
}

const VoiceAssistant = ({ weather }: VoiceAssistantProps) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [subtitle, setSubtitle] = useState('Tap the play button to hear a spoken weather summary.');
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const ensureSupportChecked = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSupported(false);
      setSubtitle('Speech synthesis is not available in this browser.');
      return false;
    }

    const utteranceCtor =
      (window as any).SpeechSynthesisUtterance ??
      (typeof SpeechSynthesisUtterance !== 'undefined' ? SpeechSynthesisUtterance : null);

    if (!utteranceCtor) {
      setSupported(false);
      setSubtitle('Speech synthesis is not available in this browser.');
      return false;
    }

    if (!supported) {
      setSupported(true);
    }
    return true;
  };

  const handlePlay = () => {
    if (!ensureSupportChecked()) {
      return;
    }

    try {
      if (utteranceRef.current) {
        window.speechSynthesis.cancel();
        utteranceRef.current = null;
      }

      const text = buildNarration(weather);
      setSubtitle('Preparing narration…');

      const UtteranceCtor =
        (window as any).SpeechSynthesisUtterance ??
        (typeof SpeechSynthesisUtterance !== 'undefined' ? SpeechSynthesisUtterance : null);
      if (!UtteranceCtor) {
        setSubtitle('Speech synthesis is not available in this browser.');
        setSupported(false);
        return;
      }

      const utterance = new UtteranceCtor(text);

      const voices = window.speechSynthesis.getVoices();
      const preferredVoice =
        voices.find((v) => /female|woman|zira|susan|eva|heera|zira/i.test(v.name)) ?? voices[0];
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.rate = 0.9;
      utterance.pitch = 1.1;

      utterance.onstart = () => {
        setIsSpeaking(true);
        setSubtitle(text);
      };
      utterance.onend = () => {
        setIsSpeaking(false);
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setSubtitle('Unable to play voice right now.');
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
      setSubtitle('Unable to play voice right now.');
    }
  };

  const handleStop = () => {
    if (utteranceRef.current) {
      window.speechSynthesis.cancel();
      utteranceRef.current = null;
    }
    setIsSpeaking(false);
  };

  return (
    <section className="voice-assistant">
      <div className="voice-header">
        <h2>AI Voice Assistant</h2>
        <p>Listen to a one-minute spoken briefing with live subtitles.</p>
      </div>
      <div className="voice-controls">
        <button type="button" onClick={isSpeaking ? handleStop : handlePlay}>
          {isSpeaking ? 'Stop narration' : 'Play weather narration'}
        </button>
      </div>
      <div className="subtitle-box">
        <p>{subtitle}</p>
      </div>
    </section>
  );
};

const galleryImages = [
  {
    src: 'https://images.pexels.com/photos/1118873/pexels-photo-1118873.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Golden sunrise over light clouds',
    label: 'Calm sunrise',
  },
  {
    src: 'https://images.pexels.com/photos/1114690/pexels-photo-1114690.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Dramatic thunderstorm over a city',
    label: 'Thunderstorm sky',
  },
  {
    src: 'https://images.pexels.com/photos/76969/pexels-photo-76969.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Snowy trees and cold winter landscape',
    label: 'Snowy forest',
  },
  {
    src: 'https://images.pexels.com/photos/1382731/pexels-photo-1382731.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Soft rainy window with city lights',
    label: 'Rain on glass',
  },
  {
    src: 'https://images.pexels.com/photos/1276299/pexels-photo-1276299.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Blue sky with scattered clouds',
    label: 'Blue sky and clouds',
  },
];

const BackgroundCarousel = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % galleryImages.length);
    }, 8000);
    return () => window.clearInterval(id);
  }, []);

  const showPrev = () => {
    setIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  const showNext = () => {
    setIndex((prev) => (prev + 1) % galleryImages.length);
  };

  const active = galleryImages[index];

  return (
    <section className="background-carousel">
      <div
        className="background-slide"
        style={{ backgroundImage: `url(${active.src})` }}
      >
        <div className="background-overlay">
          <div className="background-copy">
            <h2>Weather backdrops</h2>
            <p>
              Let the scene behind your forecast shift between calm mornings, storms, rain and snow.
              Images change automatically, and you can also browse manually.
            </p>
          </div>
          <div className="background-controls">
            <button type="button" onClick={showPrev} aria-label="Previous background">
              ‹
            </button>
            <div className="background-dots">
              {galleryImages.map((img, i) => (
                <button
                  key={img.src}
                  type="button"
                  aria-label={img.label}
                  className={i === index ? 'dot active' : 'dot'}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
            <button type="button" onClick={showNext} aria-label="Next background">
              ›
            </button>
          </div>
          <div className="background-caption">{active.label}</div>
        </div>
      </div>
    </section>
  );
};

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
      <header className="site-header">
        <span className="site-badge">WeatherStory</span>
        <span className="site-tagline">Your personal talking weather companion</span>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-inner">
          <div className="landing-hero-copy">
            <p className="landing-hero-kicker">Voice powered forecast</p>
            <h1 className="landing-hero-title">
              Let a virtual host tell you today&apos;s weather story.
            </h1>
            <p className="landing-hero-subtitle">
              Search any city and get a rich, one‑minute narrated forecast, live subtitles, and a
              cinematic weather gallery.
            </p>

            <form onSubmit={handleSubmit} className="search-card landing-search">
              <label htmlFor="city">Choose your city</label>
              <div className="search-row">
                <input
                  id="city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Try London, Bengaluru, San Francisco..."
                />
                <button type="submit" disabled={loading}>
                  {loading ? 'Searching…' : 'Tell me the weather'}
                </button>
              </div>
              <p className="helper">Powered by OpenWeather · Backed by Spring Boot & React</p>
              {error && <p className="error-inline">{error}</p>}
            </form>
          </div>

          {weather && (
            <div className="landing-hero-panel">
              <Hero data={weather} />
              <VoiceAssistant weather={weather} />
            </div>
          )}
        </div>
      </section>

      {weather && (
        <section className="details-section">
          <div className="details-header">
            <h2>Today, at a glance</h2>
            <p>
              All the key numbers for {weather.city}
              {weather.country ? `, ${weather.country}` : ''} in one quick view.
            </p>
          </div>
          <div className="stats-grid">
            {stats.map((stat) => (
              <StatCard key={stat.label} {...stat} />
            ))}
            <StatCard
              label="Coordinates"
              value={`${weather.coordinates.latitude.toFixed(
                2,
              )}, ${weather.coordinates.longitude.toFixed(2)}`}
              sublabel="Lat / Lon"
            />
            <StatCard
              label="Timezone offset"
              value={`${(weather.timezoneOffsetSeconds / 3600).toFixed(1)} h`}
              sublabel="vs UTC"
            />
          </div>
        </section>
      )}

      <section className="gallery-section">
        <BackgroundCarousel />
      </section>
    </main>
  );
}




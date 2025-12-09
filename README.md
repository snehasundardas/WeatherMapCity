## Weather Forecasting Challenge

This repository hosts a complete weather search experience that complies with the challenge requirements:

- **Backend**: Spring Boot 3.5.7 (Java 17) REST API that proxies [OpenWeather Current Weather](https://openweathermap.org/current), adds caching, validation, and friendly error payloads.
- **Frontend**: Vite + React + TypeScript single page app that lets users search for any city and renders rich, card-based weather insights.
- **New Features**: Subtitles for visually impaired users and voice command input for hands-free weather search.

### Project layout

```
.
├── backend/      # Spring Boot service (REST API + caching)
└── frontend/     # Vite React UI (SkyScout)
```

---

## Backend (`backend/`)

### Features

- `/api/weather?city=CityName` returns curated weather data (temperature, humidity, wind, sun cycle, etc.).
- Responses are cached with Caffeine (default: 200 entries, 15 minute TTL) for fast repeat queries.
- Vendor failures are translated into clear problem responses (`ErrorResponse` schema).
- CORS is enabled for the frontend dev server (`http://localhost:5173`).
- Observability via Spring Boot Actuator (health/metrics) and OpenAPI docs at `/swagger-ui.html`.

### Configuration

| Property | Description | Default |
| --- | --- | --- |
| `OPENWEATHER_API_KEY` | **Required**. Your OpenWeather key. | none |
| `openweather.base-url` | Base URL for the upstream API. | `https://api.openweathermap.org` |
| `openweather.units` | Units passed to OpenWeather (`metric`, `imperial`). | `metric` |
| `weather.cache.max-size` | Max cache entries. | `200` |
| `weather.cache.ttl-seconds` | Cache expiration. | `900` |

### Run locally

```powershell
cd backend
$env:OPENWEATHER_API_KEY = "<your-key>"
./mvnw spring-boot:run
```

#### Example API call

```
GET http://localhost:8080/api/weather?city=London
```

Response excerpt:

```12:30:backend/src/main/java/com/example/weather/dto/WeatherResponse.java
public record WeatherResponse(
        String city,
        String country,
        Coordinates coordinates,
        Temperature temperature,
        Atmosphere atmosphere,
        Wind wind,
        Sun sun,
        Clouds clouds,
        long visibilityInMeters,
        long timezoneOffsetSeconds,
        Instant fetchedAt,
        boolean cacheHit,
        String summary,
        String iconUrl) {
```

OpenAPI is available once the service is running: `http://localhost:8080/swagger-ui.html`.

---

## Frontend (`frontend/`)

### Features

- Elegant search UI with cached/live indicators, sunrise/sunset, visibility, cloud cover, wind and pressure cards.
- Talks only to the backend API (no direct vendor calls), inheriting caching benefits.
- Vite dev proxy automatically forwards `/api` requests to `localhost:8080`.
- Responsive design that works great on desktop and mobile.

### Run locally

```powershell
cd frontend
npm install   # already done if dependencies are present
npm run dev   # http://localhost:5173
```

Build the production bundle:

```powershell
npm run build
```

If the backend runs on a different host/port, create `.env` in `frontend/`:

```
VITE_API_BASE_URL=http://localhost:8080/api
```

---

## Testing

- **Backend**: `./mvnw test` exercises the OpenWeather client (via `MockWebServer`) and verifies cache behaviour in `WeatherService`.
- **Frontend**: `npm run build` ensures the TypeScript + React bundle compiles successfully. (Optional: `npm run test` can be added if React Testing Library is introduced.)

---

## Submission checklist

- [x] Spring Boot 3.5.7 / Java 17 service with caching + OpenWeather integration.
- [x] React + TypeScript UI consuming the REST API.
- [x] End-to-end instructions (see sections above).
- [x] API provider documented (OpenWeather Current Weather API).

Push the repository to a **public GitHub repo**, then reply to the challenge email (subject unchanged) with the repo URL. 







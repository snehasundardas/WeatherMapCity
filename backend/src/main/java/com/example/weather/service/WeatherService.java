package com.example.weather.service;

import java.util.Locale;
import java.util.Optional;

import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
import org.springframework.stereotype.Service;

import com.example.weather.client.OpenWeatherClient;
import com.example.weather.config.OpenWeatherProperties;
import com.example.weather.dto.WeatherResponse;

@Service
public class WeatherService {

    private final OpenWeatherClient client;
    private final Cache weatherCache;
    private final String units;

    public WeatherService(OpenWeatherClient client, CacheManager cacheManager, OpenWeatherProperties properties) {
        this.client = client;
        this.weatherCache = cacheManager.getCache("weather");
        this.units = properties.units();
    }

    public WeatherResponse getCurrentWeather(String city) {
        String normalizedCity = city.trim();
        String cacheKey = normalizedCity.toLowerCase(Locale.ROOT);

        WeatherResponse cached = Optional.ofNullable(weatherCache)
                .map(cache -> cache.get(cacheKey, WeatherResponse.class))
                .orElse(null);

        if (cached != null) {
            return cached.withCacheHit(true);
        }

        WeatherResponse freshResponse = WeatherResponse.from(client.fetchCurrentWeather(normalizedCity), units);
        Optional.ofNullable(weatherCache).ifPresent(cache -> cache.put(cacheKey, freshResponse));
        return freshResponse;
    }
}


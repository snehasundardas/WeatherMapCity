package com.example.weather.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;

import com.example.weather.client.OpenWeatherClient;
import com.example.weather.client.dto.OpenWeatherResponse;
import com.example.weather.config.OpenWeatherProperties;
import com.example.weather.dto.WeatherResponse;

class WeatherServiceTest {

    @Test
    void cachesWeatherResponses() {
        OpenWeatherClient client = mock(OpenWeatherClient.class);
        ConcurrentMapCacheManager cacheManager = new ConcurrentMapCacheManager("weather");
        OpenWeatherProperties properties = new OpenWeatherProperties("https://example.com", "key", "metric");

        OpenWeatherResponse response = new OpenWeatherResponse(
                new OpenWeatherResponse.Coord(10, 20),
                List.of(new OpenWeatherResponse.WeatherDescription("Clouds", "few clouds", "02d")),
                "stations",
                new OpenWeatherResponse.Main(18, 17, 16, 19, 1012, 60),
                new OpenWeatherResponse.Wind(3.0, 120, null),
                new OpenWeatherResponse.Clouds(40),
                new OpenWeatherResponse.Sys("US", Instant.now().getEpochSecond(), Instant.now().plusSeconds(3600).getEpochSecond()),
                0,
                10000,
                Instant.now().getEpochSecond(),
                "Denver");

        when(client.fetchCurrentWeather("Denver")).thenReturn(response);

        WeatherService service = new WeatherService(client, cacheManager, properties);

        WeatherResponse first = service.getCurrentWeather("Denver");
        WeatherResponse cached = service.getCurrentWeather("Denver");

        verify(client, times(1)).fetchCurrentWeather("Denver");
        assertThat(first.isCacheHit()).isFalse();
        assertThat(cached.isCacheHit()).isTrue();
    }
}



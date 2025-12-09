package com.example.weather.config;

import java.time.Duration;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "weather.cache")
public class WeatherCacheProperties {

    @Min(1)
    @Max(10_000)
    private int maxSize = 200;

    @Min(1)
    private long ttlSeconds = 900;

    public int getMaxSize() {
        return maxSize;
    }

    public void setMaxSize(int maxSize) {
        this.maxSize = maxSize;
    }

    public long getTtlSeconds() {
        return ttlSeconds;
    }

    public void setTtlSeconds(long ttlSeconds) {
        this.ttlSeconds = ttlSeconds;
    }

    public Duration ttl() {
        return Duration.ofSeconds(ttlSeconds);
    }
}







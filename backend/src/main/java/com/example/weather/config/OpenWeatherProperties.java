package com.example.weather.config;

import jakarta.validation.constraints.NotBlank;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.ConstructorBinding;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "openweather")
public record OpenWeatherProperties(
        @NotBlank String baseUrl,
        String apiKey,
        @NotBlank String units) {

    @ConstructorBinding
    public OpenWeatherProperties {
        // record validation handled by annotations
    }
}







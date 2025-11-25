package com.example.weather;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

import com.example.weather.config.CorsProperties;
import com.example.weather.config.OpenWeatherProperties;
import com.example.weather.config.WeatherCacheProperties;

@SpringBootApplication
@EnableConfigurationProperties({OpenWeatherProperties.class, WeatherCacheProperties.class, CorsProperties.class})
public class WeatherBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(WeatherBackendApplication.class, args);
	}

}

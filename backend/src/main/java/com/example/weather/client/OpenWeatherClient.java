package com.example.weather.client;

import java.time.Duration;
import java.util.Objects;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import com.example.weather.client.dto.OpenWeatherResponse;
import com.example.weather.config.OpenWeatherProperties;
import com.example.weather.exception.CityNotFoundException;
import com.example.weather.exception.MissingApiKeyException;
import com.example.weather.exception.WeatherClientException;

@Component
public class OpenWeatherClient {

    private static final Logger log = LoggerFactory.getLogger(OpenWeatherClient.class);

    private final WebClient webClient;
    private final OpenWeatherProperties properties;

    public OpenWeatherClient(WebClient weatherWebClient, OpenWeatherProperties properties) {
        this.webClient = weatherWebClient;
        this.properties = properties;
    }

    public OpenWeatherResponse fetchCurrentWeather(String city) {
        if (properties.apiKey() == null || properties.apiKey().isBlank()) {
            throw new MissingApiKeyException();
        }

        try {
            return webClient.get()
                    .uri(uriBuilder -> uriBuilder.path("/data/2.5/weather")
                            .queryParam("q", city)
                            .queryParam("appid", properties.apiKey())
                            .queryParam("units", properties.units())
                            .build())
                    .retrieve()
                    .onStatus(HttpStatusCode::is4xxClientError, clientResponse -> {
                        if (clientResponse.statusCode() == HttpStatus.NOT_FOUND) {
                            return clientResponse.bodyToMono(String.class)
                                    .map(body -> new CityNotFoundException(city));
                        }
                        return clientResponse.bodyToMono(String.class)
                                .map(body -> new WeatherClientException("OpenWeather returned 4xx: " + body));
                    })
                    .onStatus(HttpStatusCode::is5xxServerError, clientResponse ->
                            clientResponse.bodyToMono(String.class)
                                    .map(body -> new WeatherClientException("OpenWeather temporary error: " + body)))
                    .bodyToMono(OpenWeatherResponse.class)
                    .block(Duration.ofSeconds(10));
        } catch (WebClientResponseException ex) {
            log.error("Unexpected OpenWeather error: {}", ex.getResponseBodyAsString(), ex);
            throw translateException(city, ex);
        } catch (CityNotFoundException | WeatherClientException ex) {
            throw ex;
        } catch (Exception ex) {
            log.error("Failed to fetch weather for {}", city, ex);
            throw new WeatherClientException("Failed to contact OpenWeather", ex);
        }
    }

    private RuntimeException translateException(String city, WebClientResponseException ex) {
        if (Objects.equals(ex.getStatusCode(), HttpStatus.NOT_FOUND)) {
            return new CityNotFoundException(city);
        }
        return new WeatherClientException("OpenWeather error: " + ex.getMessage(), ex);
    }
}







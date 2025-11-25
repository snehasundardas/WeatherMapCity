package com.example.weather.client;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.reactive.function.client.WebClient;

import com.example.weather.client.dto.OpenWeatherResponse;
import com.example.weather.config.OpenWeatherProperties;
import okhttp3.mockwebserver.MockResponse;
import okhttp3.mockwebserver.MockWebServer;

class OpenWeatherClientTest {

    private MockWebServer mockWebServer;
    private OpenWeatherClient client;

    @BeforeEach
    void setUp() throws IOException {
        mockWebServer = new MockWebServer();
        mockWebServer.start();

        String baseUrl = mockWebServer.url("/").toString();
        OpenWeatherProperties properties = new OpenWeatherProperties(baseUrl, "demo-key", "metric");
        WebClient webClient = WebClient.builder().baseUrl(baseUrl).build();
        client = new OpenWeatherClient(webClient, properties);
    }

    @AfterEach
    void tearDown() throws IOException {
        mockWebServer.shutdown();
    }

    @Test
    void fetchCurrentWeather_parsesResponse() {
        mockWebServer.enqueue(new MockResponse()
                .addHeader("Content-Type", "application/json")
                .setBody("""
                        {
                          "coord": { "lon": -0.1257, "lat": 51.5085 },
                          "weather": [
                            { "description": "few clouds", "icon": "02d" }
                          ],
                          "main": {
                            "temp": 18.5,
                            "feels_like": 17.8,
                            "temp_min": 17.0,
                            "temp_max": 19.0,
                            "pressure": 1012,
                            "humidity": 55
                          },
                          "wind": { "speed": 3.6, "deg": 140 },
                          "clouds": { "all": 20 },
                          "sys": { "country": "GB", "sunrise": 1694494680, "sunset": 1694542020 },
                          "timezone": 3600,
                          "visibility": 10000,
                          "dt": 1694520000,
                          "name": "London"
                        }
                        """));

        OpenWeatherResponse response = client.fetchCurrentWeather("London");

        assertThat(response.getName()).isEqualTo("London");
        assertThat(response.getMain().getTemp()).isEqualTo(18.5);
        assertThat(response.getWeather()).hasSize(1);
    }
}


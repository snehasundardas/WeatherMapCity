package com.example.weather.dto;

import java.time.Instant;

import com.example.weather.client.dto.OpenWeatherResponse;

import lombok.Builder;
import lombok.Value;

@Value
@Builder(toBuilder = true)
public class WeatherResponse {

    String city;
    String country;
    Coordinates coordinates;
    Temperature temperature;
    Atmosphere atmosphere;
    Wind wind;
    Sun sun;
    Clouds clouds;
    long visibilityInMeters;
    long timezoneOffsetSeconds;
    Instant fetchedAt;
    boolean cacheHit;
    String summary;
    String iconUrl;

    public WeatherResponse withCacheHit(boolean cacheHit) {
        return toBuilder().cacheHit(cacheHit).build();
    }

    public static WeatherResponse from(OpenWeatherResponse source, String units) {
        var weatherEntries = source.getWeather();
        var primaryWeather = (weatherEntries == null || weatherEntries.isEmpty()) ? null : weatherEntries.get(0);
        String summary = primaryWeather != null ? primaryWeather.getDescription() : "n/a";
        String iconId = primaryWeather != null ? primaryWeather.getIcon() : null;
        String iconUrl = iconId != null ? "https://openweathermap.org/img/wn/%s@4x.png".formatted(iconId) : null;

        var coord = source.getCoord();
        var main = source.getMain();
        var wind = source.getWind();
        var sys = source.getSys();
        var clouds = source.getClouds();

        return WeatherResponse.builder()
                .city(source.getName())
                .country(sys != null ? sys.getCountry() : null)
                .coordinates(new Coordinates(coord != null ? coord.getLat() : 0, coord != null ? coord.getLon() : 0))
                .temperature(new Temperature(main != null ? main.getTemp() : Double.NaN,
                        main != null ? main.getFeelsLike() : Double.NaN,
                        main != null ? main.getTempMin() : Double.NaN,
                        main != null ? main.getTempMax() : Double.NaN,
                        units))
                .atmosphere(new Atmosphere(main != null ? main.getHumidity() : 0,
                        main != null ? main.getPressure() : 0))
                .wind(new Wind(wind != null ? wind.getSpeed() : 0,
                        wind != null ? wind.getDeg() : null,
                        wind != null ? wind.getGust() : null))
                .sun(new Sun(sys != null ? Instant.ofEpochSecond(sys.getSunrise()) : null,
                        sys != null ? Instant.ofEpochSecond(sys.getSunset()) : null))
                .clouds(new Clouds(clouds != null ? clouds.getAll() : 0))
                .visibilityInMeters(source.getVisibility())
                .timezoneOffsetSeconds(source.getTimezoneOffsetSeconds())
                .fetchedAt(Instant.ofEpochSecond(source.getDt()))
                .cacheHit(false)
                .summary(summary)
                .iconUrl(iconUrl)
                .build();
    }

    @Value
    public static class Coordinates {
        double latitude;
        double longitude;
    }

    @Value
    public static class Temperature {
        double current;
        double feelsLike;
        double min;
        double max;
        String units;
    }

    @Value
    public static class Atmosphere {
        int humidity;
        int pressure;
    }

    @Value
    public static class Wind {
        double speed;
        Integer direction;
        Double gust;
    }

    @Value
    public static class Sun {
        Instant sunrise;
        Instant sunset;
    }

    @Value
    public static class Clouds {
        int coveragePercent;
    }
}

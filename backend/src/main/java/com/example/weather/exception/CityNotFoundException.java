package com.example.weather.exception;

public class CityNotFoundException extends RuntimeException {
    public CityNotFoundException(String city) {
        super("No weather data found for '%s'".formatted(city));
    }
}





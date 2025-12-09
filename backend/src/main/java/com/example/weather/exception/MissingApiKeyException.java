package com.example.weather.exception;

public class MissingApiKeyException extends RuntimeException {
    public MissingApiKeyException() {
        super("OPENWEATHER_API_KEY is not configured. Set it before running the service.");
    }
}







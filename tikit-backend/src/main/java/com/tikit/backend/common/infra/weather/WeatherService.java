package com.tikit.backend.common.infra.weather;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;

import java.math.BigDecimal;
import java.net.URI;

@Slf4j
@Service
@RequiredArgsConstructor
public class WeatherService {

    private final RestClient restClient = RestClient.create();

    public WeatherInfo getWeather(BigDecimal lat, BigDecimal lng) {
        if (lat == null || lng == null) {
            return new WeatherInfo("알 수 없음", null);
        }

        try {
            // Open-Meteo API (Free, No Key required for non-commercial low volume)
            URI uri = UriComponentsBuilder.fromHttpUrl("https://api.open-meteo.com/v1/forecast")
                    .queryParam("latitude", lat)
                    .queryParam("longitude", lng)
                    .queryParam("current", "temperature_2m,weather_code")
                    .queryParam("timezone", "auto")
                    .build()
                    .toUri();

            OpenMeteoResponse response = restClient.get()
                    .uri(uri)
                    .retrieve()
                    .body(OpenMeteoResponse.class);

            if (response != null && response.current() != null) {
                String weatherDesc = decodeWeatherCode(response.current().weather_code());
                Double temp = response.current().temperature_2m();
                log.info("Fetched weather: {} / {}C for {},{}", weatherDesc, temp, lat, lng);
                return new WeatherInfo(weatherDesc, temp);
            }
        } catch (Exception e) {
            log.error("Failed to fetch weather for {}, {}: {}", lat, lng, e.getMessage());
        }

        return new WeatherInfo("알 수 없음", null);
    }

    private String decodeWeatherCode(int code) {
        // WMO Weather interpretation codes (WW)
        if (code == 0) return "맑음";
        if (code >= 1 && code <= 3) return "구름 조금";
        if (code == 45 || code == 48) return "안개";
        if (code >= 51 && code <= 55) return "이슬비";
        if (code >= 56 && code <= 57) return "진눈깨비";
        if (code >= 61 && code <= 65) return "비";
        if (code >= 66 && code <= 67) return "진눈깨비";
        if (code >= 71 && code <= 77) return "눈";
        if (code >= 80 && code <= 82) return "소나기";
        if (code >= 85 && code <= 86) return "눈 소나기";
        if (code >= 95) return "뇌우";
        return "흐림";
    }

    public record WeatherInfo(String description, Double temperature) {}

    // DTOs for OpenMeteo Response
    private record OpenMeteoResponse(Current current) {}
    private record Current(double temperature_2m, int weather_code) {}
}

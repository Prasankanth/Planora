package com.planora.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

@Service
public class AiService {
    private final RestClient rest;
    private final List<String> models;
    private final boolean hasKey;

    public AiService(@Value("${planora.ai.base-url}") String baseUrl,
                     @Value("${planora.ai.api-key}") String apiKey,
                     @Value("${planora.ai.model}") String modelList) {
        this.models = Arrays.stream(modelList.split(",")).map(String::trim).filter(m -> !m.isEmpty()).toList();
        this.hasKey = apiKey != null && !apiKey.isBlank();
        this.rest = RestClient.builder().baseUrl(baseUrl)
                .defaultHeader("Authorization", "Bearer " + apiKey).build();
    }

    @SuppressWarnings("unchecked")
    public String chat(String systemPrompt, String userPrompt) {
        if (!hasKey) throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                "AI key is not configured. Set AI_API_KEY and restart the backend.");
        String lastError = "";
        for (String model : models) {                       // try each model in order
            Map<String, Object> body = Map.of("model", model, "messages", List.of(
                    Map.of("role", "system", "content", systemPrompt),
                    Map.of("role", "user", "content", userPrompt)));
            try {
                Map<String, Object> res = rest.post().uri("/chat/completions").body(body).retrieve().body(Map.class);
                List<Map<String, Object>> choices = (List<Map<String, Object>>) res.get("choices");
                Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
                return (String) message.get("content");
            } catch (HttpServerErrorException | HttpClientErrorException.TooManyRequests e) {
                lastError = model + " -> " + e.getStatusCode();   // busy or limit: try the next model
            } catch (Exception e) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                        "The AI service failed (" + model + "): " + e.getMessage());
            }
        }
        throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                "All AI models are busy (" + lastError + "). Please try again in a minute.");
    }
}
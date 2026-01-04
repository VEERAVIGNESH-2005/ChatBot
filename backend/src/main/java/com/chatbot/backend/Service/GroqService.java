package com.chatbot.backend.Service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
public class GroqService {

    @Value("${groq.api.key}")
    private String apiKey;

    @Value("${groq.model}")
    private String model;

    private final RestTemplate restTemplate = new RestTemplate();

    public String getAiReply(String userMessage) {
        try {
            String url = "https://api.groq.com/openai/v1/chat/completions";

            Map<String, Object> body = new HashMap<>();
            body.put("model", model);

            List<Map<String, String>> messages = new ArrayList<>();
            messages.add(Map.of(
                    "role", "user",
                    "content", userMessage
            ));
            body.put("messages", messages);

            HttpHeaders headers = new HttpHeaders();
            headers.setBearerAuth(apiKey);
            headers.set("Content-Type", "application/json");

            HttpEntity<Map<String, Object>> request =
                    new HttpEntity<>(body, headers);

            System.out.println("🔄 Calling Groq API...");
            Map<String, Object> response =
                    restTemplate.postForObject(url, request, Map.class);

            if (response == null) {
                System.err.println("❌ Null response from Groq API");
                return "Sorry, I couldn't get a response from the AI service.";
            }

            List<Map<String, Object>> choices =
                    (List<Map<String, Object>>) response.get("choices");

            if (choices == null || choices.isEmpty()) {
                System.err.println("❌ No choices in Groq response");
                return "Sorry, the AI service didn't provide a response.";
            }

            Map<String, Object> message =
                    (Map<String, Object>) choices.get(0).get("message");

            String aiResponse = message.get("content").toString();
            System.out.println("✅ AI Response: " + aiResponse);
            return aiResponse;

        } catch (Exception e) {
            System.err.println("❌ Error calling Groq API: " + e.getMessage());
            e.printStackTrace();
            return "Sorry, I'm having trouble connecting to the AI service. Please try again.";
        }
    }
}

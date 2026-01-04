package com.chatbot.backend.DTO;

public class ChatResponse {
    private String aiResponse;

    public ChatResponse(String aiResponse) {
        this.aiResponse = aiResponse;
    }

    public String getAiResponse() {
        return aiResponse;
    }
}

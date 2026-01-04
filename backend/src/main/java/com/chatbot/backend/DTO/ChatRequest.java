package com.chatbot.backend.DTO;

public class ChatRequest {

    private String userMessage;
    private String sessionId;

    public void setUserMessage(String userMessage) {
        this.userMessage = userMessage;
    }
    
    public String getUserMessage() {
        return userMessage;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }

    public String getSessionId() {
        return sessionId;
    }

    
}

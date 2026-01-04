package com.chatbot.backend.Controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;

import com.chatbot.backend.DTO.ChatRequest;
import com.chatbot.backend.DTO.ChatResponse;
import com.chatbot.backend.Model.ChatMessage;
import com.chatbot.backend.Service.ChatService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;


@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class ChatController {

    @Autowired
    ChatService chatService;

    @PostMapping("/chat")
    public ChatResponse chat(@RequestBody ChatRequest request) {
        try {
            String userMessage = request.getUserMessage();
            String sessionId = request.getSessionId();
            System.out.println("💬 Received message: " + userMessage + " (Session: " + sessionId + ")");

            if (userMessage == null || userMessage.trim().isEmpty()) {
                return new ChatResponse("User message cannot be empty");
            }

            if (sessionId == null || sessionId.trim().isEmpty()) {
                sessionId = "session-" + System.currentTimeMillis();
            }

            String aiReply = chatService.chatAndSave(userMessage, sessionId);
            System.out.println("✅ Sending response: " + aiReply);

            return new ChatResponse(aiReply);
        } catch (Exception e) {
            System.err.println("❌ Error in chat controller: " + e.getMessage());
            e.printStackTrace();
            return new ChatResponse("Sorry, something went wrong. Please try again.");
        }
    }

    @GetMapping("history")
    public List<ChatMessage> getAllChat(){
        return chatService.getChatHistory();
    }

    @GetMapping("/test")
    public String test() {
        return "Backend is working!";
    }

    @DeleteMapping("/chat/{id}")
    public String deleteMessage(@PathVariable String id) {
        try {
            chatService.deleteMessage(id);
            return "Message deleted successfully";
        } catch (Exception e) {
            System.err.println("❌ Error deleting message: " + e.getMessage());
            return "Failed to delete message";
        }
    }

    @DeleteMapping("/delete/{sessionId}")
    public String deleteSession(@PathVariable String sessionId) {
        try {
            System.out.println("💬 Received delete request for session: " + sessionId);
            chatService.deleteSession(sessionId);
            System.out.println("✅ Session deletion completed for: " + sessionId);
            return "Session deleted successfully";
        } catch (Exception e) {
            System.err.println("❌ Error deleting session: " + e.getMessage());
            e.printStackTrace();
            return "Failed to delete session: " + e.getMessage();
        }
    }

    @PutMapping("/session/{sessionId}/title")
    public String updateSessionTitle(@PathVariable String sessionId, @RequestBody Map<String, String> request) {
        try {
            String newTitle = request.get("title");
            chatService.updateSessionTitle(sessionId, newTitle);
            return "Session title updated successfully";
        } catch (Exception e) {
            System.err.println("❌ Error updating session title: " + e.getMessage());
            return "Failed to update session title";
        }
    }
}

package com.chatbot.backend.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.chatbot.backend.Model.ChatMessage;
import com.chatbot.backend.Repository.ChatRepository;

@Service
public class ChatService {
    @Autowired
    ChatRepository chatRepository;

    @Autowired
    GroqService groqService;
     

        public String chatAndSave(String userMsg, String sessionId) {

                System.out.println("➡️ USER MESSAGE: " + userMsg + " (Session: " + sessionId + ")");

                // Get conversation context from previous messages
                String contextualMessage = buildContextualMessage(userMsg, sessionId);

                // Call Groq AI with contextual message
                String aiReply = groqService.getAiReply(contextualMessage);

                // Get existing session title if available
                String sessionTitle = null;
                List<ChatMessage> existingMessages = chatRepository.findBySessionId(sessionId);
                if (!existingMessages.isEmpty()) {
                    sessionTitle = existingMessages.get(0).getSessionTitle();
                }

                // Save to MongoDB
                ChatMessage msg = new ChatMessage(
                        null,
                        sessionId,
                        sessionTitle,
                        userMsg,
                        aiReply,
                        LocalDateTime.now()
                );

                chatRepository.save(msg);

                return aiReply;
            }

            public List<ChatMessage> getChatHistory(){
                return chatRepository.findAll();
            }

            public void deleteMessage(String id) {
                chatRepository.deleteById(id);
                System.out.println("🗑️ Deleted message with ID: " + id);
            }

            public void deleteSession(String sessionId) {
                System.out.println("🗑️ Starting deleteSession for: " + sessionId);
                
                try {
                    // Find messages for this specific session
                    List<ChatMessage> sessionMessages = chatRepository.findBySessionId(sessionId);
                    System.out.println("🔍 Found " + sessionMessages.size() + " messages for session: " + sessionId);
                    
                    if (!sessionMessages.isEmpty()) {
                        chatRepository.deleteAll(sessionMessages);
                        System.out.println("✅ Successfully deleted " + sessionMessages.size() + " messages for session: " + sessionId);
                    } else {
                        System.out.println("⚠️ No messages found for session: " + sessionId);
                    }
                    
                } catch (Exception e) {
                    System.err.println("❌ Error in deleteSession: " + e.getMessage());
                    e.printStackTrace();
                    throw new RuntimeException("Failed to delete session: " + sessionId, e);
                }
            }

            public void updateSessionTitle(String sessionId, String newTitle) {
                try {
                    List<ChatMessage> sessionMessages = chatRepository.findBySessionId(sessionId);
                    for (ChatMessage message : sessionMessages) {
                        message.setSessionTitle(newTitle);
                    }
                    chatRepository.saveAll(sessionMessages);
                    System.out.println("✅ Updated title for session " + sessionId + " to: " + newTitle);
                } catch (Exception e) {
                    System.err.println("❌ Error updating session title: " + e.getMessage());
                    throw e;
                }
            }

            private String buildContextualMessage(String userMsg, String sessionId) {
                List<ChatMessage> recentMessages = chatRepository.findBySessionId(sessionId);
                
                if (recentMessages.isEmpty()) {
                    return userMsg;
                }
                
                // Get last 3 messages for context
                int startIndex = Math.max(0, recentMessages.size() - 3);
                List<ChatMessage> contextMessages = recentMessages.subList(startIndex, recentMessages.size());
                
                // Extract keywords from previous messages
                Set<String> keywords = new HashSet<>();
                for (ChatMessage msg : contextMessages) {
                    keywords.addAll(extractKeywords(msg.getUserMessage()));
                    keywords.addAll(extractKeywords(msg.getAiResponse()));
                }
                
                // Build contextual message
                StringBuilder context = new StringBuilder();
                if (!keywords.isEmpty()) {
                    context.append("Previous conversation context: ");
                    context.append(String.join(", ", keywords));
                    context.append("\n\n");
                }
                context.append("Current question: ").append(userMsg);
                
                return context.toString();
            }
            
            private Set<String> extractKeywords(String text) {
                if (text == null || text.trim().isEmpty()) {
                    return new HashSet<>();
                }
                
                // Simple keyword extraction - remove common words
                String[] stopWords = {"the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "of", "with", "by", "is", "are", "was", "were", "be", "been", "have", "has", "had", "do", "does", "did", "will", "would", "could", "should", "may", "might", "can", "this", "that", "these", "those", "i", "you", "he", "she", "it", "we", "they", "me", "him", "her", "us", "them", "my", "your", "his", "her", "its", "our", "their", "what", "when", "where", "why", "how", "who", "which"};
                Set<String> stopWordSet = new HashSet<>(Arrays.asList(stopWords));
                
                Set<String> keywords = new HashSet<>();
                String[] words = text.toLowerCase().replaceAll("[^a-zA-Z0-9\\s]", "").split("\\s+");
                
                for (String word : words) {
                    if (word.length() > 3 && !stopWordSet.contains(word)) {
                        keywords.add(word);
                    }
                }
                
                return keywords;
            }

}

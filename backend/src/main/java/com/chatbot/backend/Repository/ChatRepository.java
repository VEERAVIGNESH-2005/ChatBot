package com.chatbot.backend.Repository;

import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.chatbot.backend.Model.ChatMessage;

@Repository
public interface ChatRepository extends MongoRepository<ChatMessage , String>{
    List<ChatMessage> findBySessionId(String sessionId);
}
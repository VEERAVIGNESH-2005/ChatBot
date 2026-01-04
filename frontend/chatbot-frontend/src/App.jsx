import { useState, useEffect } from "react";
import "./App.css";
import MessageList from "./components/MessageList";
import ChatInput from "./components/ChatInput";
import Sidebar from "./components/Sidebar";
import ThemeToggle from "./components/ThemeToggle";
import { chatAPI } from "./services/api";

function App() {
  const [chatSessions, setChatSessions] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Load chat sessions on component mount
  useEffect(() => {
    loadChatSessions();
  }, []);

  const loadChatSessions = async () => {
    try {
      const history = await chatAPI.getChatHistory();
      
      // Group messages by session
      const sessions = groupMessagesBySession(history);
      setChatSessions(sessions);
      
      // Get last active session from localStorage
      const lastSessionId = localStorage.getItem('currentSessionId');
      
      if (sessions.length > 0) {
        // Try to restore last session, fallback to first session
        const targetSession = sessions.find(s => s.id === lastSessionId) || sessions[0];
        setCurrentSessionId(targetSession.id);
        setMessages(targetSession.messages);
        localStorage.setItem('currentSessionId', targetSession.id);
      } else {
        createNewSession();
      }
    } catch (error) {
      console.error('Failed to load chat sessions:', error);
      createNewSession();
    }
  };

  const groupMessagesBySession = (history) => {
    if (history.length === 0) return [];
    
    // Group messages by sessionId
    const sessionGroups = {};
    
    history.forEach(chat => {
      const sessionId = chat.sessionId || 'session-1';
      if (!sessionGroups[sessionId]) {
        sessionGroups[sessionId] = {
          id: sessionId,
          title: chat.sessionTitle, // Extract session title from backend
          messages: [],
          createdAt: new Date(chat.timestamp || Date.now())
        };
      }
      
      sessionGroups[sessionId].messages.push(
        { role: "user", text: chat.userMessage, id: chat.id, sessionId },
        { role: "bot", text: chat.aiResponse || chat.botReply || 'No response', id: chat.id, sessionId }
      );
    });
    
    // Convert to array and sort by creation date (newest first)
    return Object.values(sessionGroups).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  };

  const createNewSession = () => {
    const newSessionId = `session-${Date.now()}`;
    const newSession = {
      id: newSessionId,
      messages: [],
      createdAt: new Date()
    };
    
    setChatSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSessionId);
    setMessages([]);
    localStorage.setItem('currentSessionId', newSessionId);
  };

  const selectSession = (sessionId) => {
    const session = chatSessions.find(s => s.id === sessionId);
    if (session) {
      setCurrentSessionId(sessionId);
      setMessages(session.messages);
      localStorage.setItem('currentSessionId', sessionId);
    }
  };

  const updateCurrentSession = (newMessages) => {
    setChatSessions(prev => prev.map(session => 
      session.id === currentSessionId 
        ? { ...session, messages: newMessages }
        : session
    ));
  };

  const handleSend = async (userMessage) => {
    const tempId = Date.now().toString();
    const newMessages = [...messages, { role: "user", text: userMessage, id: tempId, sessionId: currentSessionId }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const data = await chatAPI.sendMessage(userMessage, currentSessionId);
      const finalMessages = [
        ...newMessages.slice(0, -1),
        { role: "user", text: userMessage, id: tempId, sessionId: currentSessionId },
        { role: "bot", text: data.aiResponse, id: tempId, sessionId: currentSessionId }
      ];
      setMessages(finalMessages);
      updateCurrentSession(finalMessages);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessages = [...newMessages, { role: "bot", text: "Sorry, I'm having trouble connecting. Please try again.", id: tempId, sessionId: currentSessionId }];
      setMessages(errorMessages);
      updateCurrentSession(errorMessages);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (messageId) => {
    if (window.confirm('Are you sure you want to delete this conversation?')) {
      try {
        await chatAPI.deleteMessage(messageId);
        const updatedMessages = messages.filter(msg => msg.id !== messageId);
        setMessages(updatedMessages);
        updateCurrentSession(updatedMessages);
      } catch (error) {
        console.error('Delete error:', error);
      }
    }
  };

  const handleEdit = async (messageId, newText) => {
    setIsLoading(true);
    try {
      await chatAPI.deleteMessage(messageId);
      
      const filteredMessages = messages.filter(msg => msg.id !== messageId);
      const data = await chatAPI.sendMessage(newText, currentSessionId);
      
      const newId = Date.now().toString();
      const updatedMessages = [
        ...filteredMessages,
        { role: "user", text: newText, id: newId, sessionId: currentSessionId },
        { role: "bot", text: data.aiResponse, id: newId, sessionId: currentSessionId }
      ];
      
      setMessages(updatedMessages);
      updateCurrentSession(updatedMessages);
    } catch (error) {
      console.error('Edit error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getLastUserMessageId = () => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'user') {
        return messages[i].id;
      }
    }
    return null;
  };



  return (
    <div className="app">
      <Sidebar 
        chatSessions={chatSessions}
        currentSessionId={currentSessionId}
        onNewChat={createNewSession}
        onSelectSession={selectSession}
        setChatSessions={setChatSessions}
        setMessages={setMessages}
        setCurrentSessionId={setCurrentSessionId}
      />
      <div className="chat-container">
        <div className="chat-header">
          <ThemeToggle />
        </div>
        <MessageList 
          messages={messages}
          isLoading={isLoading} 
          onDelete={handleDelete}
          onEdit={handleEdit}
          lastUserMessageId={getLastUserMessageId()}
        />
        <ChatInput onSend={handleSend} isLoading={isLoading} />
      </div>
    </div>
  );
}

export default App;

import { useEffect, useRef } from 'react';
import Message from './Message';

function MessageList({ messages, isLoading, onDelete, onEdit, lastUserMessageId }) {
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  return (
    <div className="messages">
      {messages.length === 0 ? (
        <div className="welcome-message">
          <h2>Welcome to ChatBot</h2>
          <p>Ask me anything to get started!</p>
        </div>
      ) : (
        messages.map((msg, i) => (
          <Message 
            key={i} 
            message={msg} 
            onDelete={onDelete}
            onEdit={onEdit}
            canEdit={msg.role === 'user' && msg.id === lastUserMessageId}
          />
        ))
      )}
      {isLoading && (
        <div className="message bot loading">
          <div className="typing-indicator">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
}

export default MessageList;
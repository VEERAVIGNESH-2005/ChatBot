import { useState } from 'react';
import { chatAPI } from '../services/api';

function Sidebar({ chatSessions, currentSessionId, onNewChat, onSelectSession, setChatSessions, setMessages, setCurrentSessionId }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [editingSessionId, setEditingSessionId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [showInfoModal, setShowInfoModal] = useState(false);

  const generateSessionTitle = (messages, sessionTitle) => {
    if (sessionTitle) return sessionTitle;
    if (messages.length === 0) return 'New Chat';
    const firstUserMessage = messages.find(msg => msg.role === 'user');
    return firstUserMessage ? firstUserMessage.text.slice(0, 30) + '...' : 'New Chat';
  };

  const handleEditTitle = (sessionId, currentTitle) => {
    setEditingSessionId(sessionId);
    setEditTitle(currentTitle);
  };

  const handleSaveTitle = async (sessionId) => {
    try {
      await chatAPI.updateSessionTitle(sessionId, editTitle);
      
      // Update local session data
      setChatSessions(prev => prev.map(session => 
        session.id === sessionId 
          ? { ...session, title: editTitle }
          : session
      ));
      
      setEditingSessionId(null);
      setEditTitle('');
    } catch (error) {
      console.error('Error updating title:', error);
    }
  };

  const handleCancelEdit = () => {
    setEditingSessionId(null);
    setEditTitle('');
  };

  const handledelete = async (e, sessionid) => {
    e.stopPropagation();
    console.log('Attempting to delete session:', sessionid);
    
    if (window.confirm('Are you sure you want to delete this conversation?')) {
      try {
        const result = await chatAPI.deleteSession(sessionid);
        console.log('Delete result:', result);
        
        // Remove session from list
        const updatedSessions = chatSessions.filter(chat => chat.id !== sessionid);
        setChatSessions(updatedSessions);
        
        // If deleted session was current, switch to next available session
        if (sessionid === currentSessionId) {
          if (updatedSessions.length > 0) {
            // Find the next session (or first if current was first)
            const currentIndex = chatSessions.findIndex(s => s.id === sessionid);
            const nextSession = updatedSessions[currentIndex] || updatedSessions[currentIndex - 1] || updatedSessions[0];
            
            setCurrentSessionId(nextSession.id);
            setMessages(nextSession.messages);
            localStorage.setItem('currentSessionId', nextSession.id);
          } else {
            // No sessions left, create new one
            onNewChat();
          }
        }
      } catch (error) {
        console.error('Delete error:', error);
        alert('Failed to delete session. Please try again.');
      }
    }
  }
    
  return (
    <>
      <div className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="header-left">
            <button 
              className="logo-btn" 
              onClick={() => setShowInfoModal(true)}
              title="About ChatBot"
            >
              <img 
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRzpRKc7DG211yP2otjtWE9bU2aKRM9SkcNxA&s" 
                alt="ChatBot Logo" 
                className="logo-img"
              />
            </button>
            <button className="new-chat-btn" onClick={onNewChat}>
              ➕ New Chat
            </button>
          </div>
          <button 
            className="collapse-btn" 
            onClick={() => setIsCollapsed(!isCollapsed)}
          >
            {isCollapsed ? '→' : '←'}
          </button>
        </div>
      
      {!isCollapsed && (
        <div className="chat-history">
          <h3>Chat History</h3>
          <div className="session-list">
            {chatSessions.map(session => (
              <div key={session.id} className="session-item">
                {editingSessionId === session.id ? (
                  <div className="session-edit">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="session-title-input"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveTitle(session.id);
                        if (e.key === 'Escape') handleCancelEdit();
                      }}
                      autoFocus
                    />
                    <button onClick={() => handleSaveTitle(session.id)} className="save-title-btn">✓</button>
                    <button onClick={handleCancelEdit} className="cancel-title-btn">✗</button>
                  </div>
                ) : (
                  <>
                    <button
                      className={`session-btn ${session.id === currentSessionId ? 'active' : ''}`}
                      onClick={() => onSelectSession(session.id)}
                    >
                      {generateSessionTitle(session.messages, session.title)}
                    </button>
                    <div className="session-actions">
                      <button
                        className="session-edit-btn"
                        onClick={() => handleEditTitle(session.id, generateSessionTitle(session.messages, session.title))}
                        title="Edit title"
                      >
                        ✏️
                      </button>
                      <button
                        className="session-delete-btn"
                        onClick={(e) => handledelete(e, session.id)}
                        title="Delete session"
                      >
                        🗑️
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>

    {showInfoModal && (
      <div className="info-modal-overlay" onClick={() => setShowInfoModal(false)}>
        <div className="info-modal" onClick={e => e.stopPropagation()}>
          <div className="info-header">
            <img 
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRzpRKc7DG211yP2otjtWE9bU2aKRM9SkcNxA&s" 
              alt="ChatBot Logo" 
              className="info-logo"
            />
            <h2>AI ChatBot</h2>
            <button 
              className="close-info-btn"
              onClick={() => setShowInfoModal(false)}
            >
              ×
            </button>
          </div>
          
          <div className="info-content">
            <div className="info-section">
              <h3>💬 About</h3>
              <p>An intelligent chatbot application with real-time conversations, and conversation history management.</p>
            </div>
            
            <div className="info-section">
              <h3>👨💻 Developer</h3>
              <p><strong>Veeravignesh J</strong></p>
            </div>
            
            <div className="info-section">
              <h3>🛠️ Technologies</h3>
              <div className="tech-grid">
                <span className="tech-tag">React 19</span>
                <span className="tech-tag">Spring Boot</span>
                <span className="tech-tag">MongoDB</span>
                <span className="tech-tag">Groq AI</span>
                <span className="tech-tag">Vite</span>
                <span className="tech-tag">Java 17</span>
              </div>
            </div>
            
            <div className="info-section">
              <h3>✨ Features</h3>
              <ul>
                <li>Real-time AI conversations</li>
                <li>Chat history persistence</li>
                <li>Session management</li>
                <li>Dark/Light theme</li>
                <li>Copy responses</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    )}
  </>
  );
}

export default Sidebar;
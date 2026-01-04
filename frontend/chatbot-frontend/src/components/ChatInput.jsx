import { useState, useRef, useEffect } from 'react';

function ChatInput({ onSend, isLoading }) {
  const [input, setInput] = useState('');
  const textareaRef = useRef(null);

  const SendIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
    </svg>
  );

  const LoadingIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 4V2A10 10 0 0 0 2 12h2a8 8 0 0 1 8-8z">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="1s" repeatCount="indefinite"/>
      </path>
    </svg>
  );

  const adjustHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = '55px';
      if (textarea.scrollHeight > 55) {
        textarea.style.height = Math.min(textarea.scrollHeight, 160) + 'px';
      }
    }
  }

  useEffect(() => {
    adjustHeight();
  }, [input]);

  const handleInputChange = (e) => {
    setInput(e.target.value);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    
    onSend(input.trim());
    setInput('');
  };

  return (
    <form className="input-wrapper" onSubmit={handleSubmit}>
      <textarea
        ref={textareaRef}
        placeholder="Ask anything..."
        value={input}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        disabled={isLoading}
        rows={1}
        className="chat-textarea"
      />
      
      <button 
        type="submit"
        className={`icon-btn send ${isLoading ? 'disabled' : ''}`}
        disabled={isLoading}
      >
        {isLoading ? <LoadingIcon /> : <SendIcon />}
      </button>
    </form>
  );
}

export default ChatInput;
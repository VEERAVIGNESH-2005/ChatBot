import { useState } from 'react';
import { formatMessage, hasCodeBlock} from '../utils/messageFormatter';

function Message({ message, onDelete, onEdit, canEdit }) {
  const { role, text, id, files } = message;
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(text);
  const [copiedStates, setCopiedStates] = useState({});
  const [responseCopied, setResponseCopied] = useState(false);

  const handleEdit = () => {
    setIsEditing(true);
    setEditText(text);
  };

  const handleSave = () => {
    if (editText.trim() && editText !== text) {
      onEdit(id, editText.trim());
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditText(text);
    setIsEditing(false);
  };

  const handleCodeCopy = (code, index) => {
    navigator.clipboard.writeText(code);
    setCopiedStates(prev => ({ ...prev, [index]: true }));
    setTimeout(() => {
      setCopiedStates(prev => ({ ...prev, [index]: false }));
    }, 5000);
  };

  const handleResponseCopy = () => {
    navigator.clipboard.writeText(text);
    setResponseCopied(true);
    setTimeout(() => {
      setResponseCopied(false);
    }, 5000);
  };

  const renderFiles = () => {
    if (!files || files.length === 0) return null;
    
    return (
      <div className="message-files">
        {files.map((file, index) => (
          <div key={index} className="file-attachment">
            {file.type?.startsWith('image/') ? (
              <img src={URL.createObjectURL(file)} alt={file.name} className="file-image" />
            ) : (
              <div className="file-doc">
                📄 {file.name}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderContent = () => {
    if (hasCodeBlock(text)) {
      const parts = text.split(/(```[\s\S]*?```|`[^`]+`)/);
      
      return parts.map((part, index) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          const match = part.match(/```(\w+)?\n?([\s\S]*?)```/);
          const language = match?.[1] || 'text';
          const code = match?.[2]?.trim() || '';
          
          return (
            <div key={index} className="code-block">
              <div className="code-header">
                <span>{language}</span>
                <button 
                  onClick={() => handleCodeCopy(code, index)}
                  disabled={copiedStates[index]}
                  className={copiedStates[index] ? 'copied' : ''}
                >
                  {copiedStates[index] ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <pre><code>{code}</code></pre>
            </div>
          );
        } else if (part.startsWith('`') && part.endsWith('`')) {
          const code = part.slice(1, -1);
          return <code key={index} className="inline-code">{code}</code>;
        } else {
          return (
            <span 
              key={index} 
              dangerouslySetInnerHTML={{ __html: formatMessage(part) }}
            />
          );
        }
      });
    }

    return (
      <span dangerouslySetInnerHTML={{ __html: formatMessage(text) }} />
    );
  };

  if (isEditing) {
    return (
      <div className={`message ${role} editing`}>
        <textarea
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          className="edit-textarea"
        />
        <div className="edit-buttons">
          <button onClick={handleSave} className="save-btn">✓</button>
          <button onClick={handleCancel} className="cancel-btn">✗</button>
        </div>
      </div>
    );
  }

  return (
    <div className={`message ${role}`}>
      {renderFiles()}
      {text && renderContent()}
      {role === 'bot' && (
        <button 
          className={`copy-response-btn ${responseCopied ? 'copied' : ''}`}
          onClick={handleResponseCopy}
          disabled={responseCopied}
          title="Copy response"
        >
          {responseCopied ? 'Copied!' : '📋'}
        </button>
      )}
      {role === 'user' && (
        <div className="message-actions">
          {canEdit && (
            <button 
              className="edit-btn" 
              onClick={handleEdit}
              title="Edit message"
            >
              ✏️
            </button>
          )}
          <button 
            className="delete-btn" 
            onClick={() => onDelete(id)}
            title="Delete conversation"
          >
            🗑️
          </button>
        </div>
      )}
    </div>
  );
}

export default Message;
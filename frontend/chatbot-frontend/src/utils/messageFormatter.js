export const formatMessage = (text) => {
  if (!text) return '';
  
  // Clean and format the text
  let formatted = text
    .replace(/\*{3,}/g, '') // Remove 3+ asterisks
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold text
    .replace(/\*(.*?)\*/g, '<em>$1</em>') // Italic text
    .replace(/\n/g, '<br>') // Convert line breaks to HTML
    .trim();
  
  return formatted;
};

export const hasCodeBlock = (text) => {
  return text && (text.includes('```') || text.includes('`'));
};

export const extractCodeBlocks = (text) => {
  const codeBlockRegex = /```(\w+)?\n?([\s\S]*?)```/g;
  const inlineCodeRegex = /`([^`]+)`/g;
  
  const blocks = [];
  let match;
  
  // Extract code blocks
  while ((match = codeBlockRegex.exec(text)) !== null) {
    blocks.push({
      type: 'block',
      language: match[1] || 'text',
      code: match[2].trim()
    });
  }
  
  // Extract inline code
  while ((match = inlineCodeRegex.exec(text)) !== null) {
    blocks.push({
      type: 'inline',
      code: match[1]
    });
  }
  
  return blocks;
};
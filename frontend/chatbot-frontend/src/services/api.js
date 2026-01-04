import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const chatAPI = {
  sendMessage: async (userMessage, sessionId) => {
    console.log('🚀 Sending message:', userMessage, 'Session:', sessionId);
    try {
      const response = await api.post('/chat', { userMessage, sessionId });
      console.log('✅ Response received:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ API Error:', error.response?.data || error.message);
      throw error;
    }
  },

  getChatHistory: async () => {
    console.log('📜 Fetching chat history...');
    try {
      const response = await api.get('/history');
      console.log('✅ History received:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ History Error:', error.response?.data || error.message);
      throw error;
    }
  },

  deleteMessage: async (id) => {
    console.log('🗑️ Deleting message:', id);
    try {
      const response = await api.delete(`/chat/${id}`);
      console.log('✅ Message deleted:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Delete Error:', error.response?.data || error.message);
      throw error;
    }
  },

  getSessionMessages: async (sessionId) => {
    console.log('📜 Fetching session messages:', sessionId);
    try {
      const response = await api.get(`/history/${sessionId}`);
      console.log('✅ Session messages received:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Session Error:', error.response?.data || error.message);
      throw error;
    }
  },

  updateSessionTitle: async (sessionId, title) => {
    console.log('✏️ Updating session title:', sessionId, title);
    try {
      const response = await api.put(`/session/${sessionId}/title`, { title });
      console.log('✅ Title updated:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Title Update Error:', error.response?.data || error.message);
      throw error;
    }
  },

  deleteSession: async (sessionId) => {
    console.log('🗑️ Deleting session:', sessionId);
    try {
      const response = await api.delete(`/delete/${sessionId}`);
      console.log('✅ Session deleted:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Session Delete Error:', error.response?.data || error.message);
      throw error;
    }
  },
};

export default api;
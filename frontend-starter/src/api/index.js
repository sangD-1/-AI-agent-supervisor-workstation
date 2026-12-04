// src/api/index.js
import axios from 'axios';

export let API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';
if (typeof window !== 'undefined' && (API_URL.includes('backend:8080') || !API_URL)) {
  API_URL = 'http://localhost:8080';
}

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Conversations API
export const getConversations = async (filters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      params.append(key, val);
    }
  });
  const response = await api.get(`/api/conversations?${params.toString()}`);
  return response.data;
};

export const getConversation = async (id) => {
  const response = await api.get(`/api/conversations/${id}`);
  return response.data;
};

export const addMessage = async (conversationId, message) => {
  const response = await api.post(`/api/conversations/${conversationId}/messages`, message);
  return response.data;
};

export const updateConversationStatus = async (conversationId, status) => {
  const response = await api.patch(`/api/conversations/${conversationId}/status`, { status });
  return response.data;
};

export const addTags = async (conversationId, tags) => {
  const response = await api.post(`/api/conversations/${conversationId}/tags`, { tags });
  return response.data;
};

// Agents API
export const getAgents = async () => {
  const response = await api.get('/api/agents');
  return response.data;
};

export const getAgent = async (id) => {
  const response = await api.get(`/api/agents/${id}`);
  return response.data;
};

export const updateAgentConfig = async (id, config) => {
  const response = await api.patch(`/api/agents/${id}/config`, config);
  return response.data;
};

export const getAgentMetrics = async (id) => {
  const response = await api.get(`/api/agents/${id}/metrics`);
  return response.data;
};

// Presets API
export const getPresets = async () => {
  const response = await api.get('/api/presets');
  return response.data;
};

export const savePreset = async (preset) => {
  const response = await api.post('/api/presets', preset);
  return response.data;
};

// Intervention API
export const interveneInConversation = async (conversationId, supervisorId = 'supervisor-001', notes = '') => {
  const response = await api.post('/api/intervene', { conversationId, supervisorId, notes });
  return response.data;
};

export const releaseIntervention = async (conversationId, supervisorNotes = '') => {
  const response = await api.post('/api/intervene/release', { conversationId, supervisorNotes });
  return response.data;
};

// Templates API
export const getTemplates = async (filters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') params.append(k, v);
  });
  const response = await api.get(`/api/templates?${params.toString()}`);
  return response.data;
};

export const getTemplate = async (id) => {
  const response = await api.get(`/api/templates/${id}`);
  return response.data;
};

export const createTemplate = async (templateData) => {
  const response = await api.post('/api/templates', templateData);
  return response.data;
};

export const updateTemplate = async (id, templateData) => {
  const response = await api.patch(`/api/templates/${id}`, templateData);
  return response.data;
};

export const deleteTemplate = async (id) => {
  const response = await api.delete(`/api/templates/${id}`);
  return response.data;
};

// Knowledge Base API
export const getKnowledgeBases = async () => {
  const response = await api.get('/api/knowledge-base');
  return response.data;
};

// Analytics API
export const getOverviewAnalytics = async (params = {}) => {
  const response = await api.get('/api/analytics/overview', { params });
  return response.data;
};

export const getAgentAnalytics = async (params = {}) => {
  const response = await api.get('/api/analytics/agents', { params });
  return response.data;
};

export const getIssueAnalytics = async (params = {}) => {
  const response = await api.get('/api/analytics/issues', { params });
  return response.data;
};

// Mock LLM API
export const generateLlmResponse = async (payload) => {
  const response = await api.post('/api/llm/generate', payload);
  return response.data;
};

export const analyzeSentiment = async (text) => {
  const response = await api.post('/api/llm/sentiment', { text });
  return response.data;
};

export default api;

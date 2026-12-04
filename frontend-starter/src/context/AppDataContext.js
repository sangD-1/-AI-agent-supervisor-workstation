// src/context/AppDataContext.js
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import * as api from '../api';
import { useWebSocket } from './WebSocketContext';

const AppDataContext = createContext(null);
export const useAppData = () => useContext(AppDataContext);

export const AppDataProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [agents, setAgents] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [knowledgeBases] = useState([]);
  const [presets, setPresets] = useState([]);
  const [overviewAnalytics, setOverviewAnalytics] = useState(null);

  const [loading, setLoading] = useState({
    conversations: true,
    agents: true,
    templates: true,
    analytics: true
  });
  const [error, setError] = useState({});

  const { lastMessage, isConnected } = useWebSocket();

  // Load initial data
  const loadConversations = useCallback(async (filters = {}) => {
    try {
      setLoading(prev => ({ ...prev, conversations: true }));
      const res = await api.getConversations(filters);
      setConversations(res.data || []);
      setLoading(prev => ({ ...prev, conversations: false }));
    } catch (err) {
      console.error('Failed loading conversations:', err);
      setError(prev => ({ ...prev, conversations: err.message }));
      setLoading(prev => ({ ...prev, conversations: false }));
    }
  }, []);

  const loadAgents = useCallback(async () => {
    try {
      setLoading(prev => ({ ...prev, agents: true }));
      const data = await api.getAgents();
      setAgents(data || []);
      setLoading(prev => ({ ...prev, agents: false }));
    } catch (err) {
      console.error('Failed loading agents:', err);
      setError(prev => ({ ...prev, agents: err.message }));
      setLoading(prev => ({ ...prev, agents: false }));
    }
  }, []);

  const loadTemplates = useCallback(async (filters = {}) => {
    try {
      setLoading(prev => ({ ...prev, templates: true }));
      const data = await api.getTemplates(filters);
      setTemplates(data || []);
      setLoading(prev => ({ ...prev, templates: false }));
    } catch (err) {
      console.error('Failed loading templates:', err);
      setError(prev => ({ ...prev, templates: err.message }));
      setLoading(prev => ({ ...prev, templates: false }));
    }
  }, []);

  const loadOverviewAnalytics = useCallback(async (params = {}, isBackground = false) => {
    try {
      if (!isBackground) setLoading(prev => ({ ...prev, analytics: true }));
      const data = await api.getOverviewAnalytics(params);
      setOverviewAnalytics(data);
      if (!isBackground) setLoading(prev => ({ ...prev, analytics: false }));
    } catch (err) {
      console.error('Failed loading analytics:', err);
      if (!isBackground) setLoading(prev => ({ ...prev, analytics: false }));
    }
  }, []);

  const loadPresets = useCallback(async () => {
    try {
      const data = await api.getPresets();
      setPresets(data || []);
    } catch (err) {
      console.error('Failed loading presets:', err);
    }
  }, []);

  useEffect(() => {
    loadConversations();
    loadAgents();
    loadTemplates();
    loadOverviewAnalytics();
    loadPresets();
  }, [loadConversations, loadAgents, loadTemplates, loadOverviewAnalytics, loadPresets]);

  // Live metric auto-refresh every 2 seconds
  useEffect(() => {
    const refreshTimer = setInterval(() => {
      loadOverviewAnalytics({}, true);
    }, 2000);
    return () => clearInterval(refreshTimer);
  }, [loadOverviewAnalytics]);

  // Handle live WebSocket updates
  useEffect(() => {
    if (!lastMessage) return;

    try {
      switch (lastMessage.type) {
        case 'conversations_update':
          if (Array.isArray(lastMessage.data)) {
            setConversations(lastMessage.data);
          }
          break;

        case 'new_conversation':
          if (lastMessage.data) {
            setConversations(prev => [lastMessage.data, ...prev]);
          }
          break;

        case 'message_update':
          if (lastMessage.conversationId && lastMessage.message) {
            setConversations(prev =>
              prev.map(c => {
                if (c.id === lastMessage.conversationId) {
                  return {
                    ...c,
                    messages: [...(c.messages || []), lastMessage.message]
                  };
                }
                return c;
              })
            );
          }
          break;

        case 'metrics_update':
          if (lastMessage.conversationId && lastMessage.metrics) {
            setConversations(prev =>
              prev.map(c => {
                if (c.id === lastMessage.conversationId) {
                  return {
                    ...c,
                    metrics: { ...c.metrics, ...lastMessage.metrics }
                  };
                }
                return c;
              })
            );
          }
          break;

        case 'agent_update':
          if (lastMessage.data && lastMessage.agentId) {
            setAgents(prev =>
              prev.map(a => (a.id === lastMessage.agentId ? { ...a, ...lastMessage.data } : a))
            );
          }
          break;

        case 'intervention_started':
          if (lastMessage.conversationId) {
            setConversations(prev =>
              prev.map(c => {
                if (c.id === lastMessage.conversationId) {
                  return {
                    ...c,
                    status: 'escalated',
                    humanIntervention: lastMessage.intervention || { occurred: true }
                  };
                }
                return c;
              })
            );
          }
          break;

        case 'intervention_released':
          if (lastMessage.conversationId) {
            setConversations(prev =>
              prev.map(c => {
                if (c.id === lastMessage.conversationId) {
                  return {
                    ...c,
                    status: 'active',
                    supervisorNotes: lastMessage.supervisorNotes || c.supervisorNotes,
                    humanIntervention: {
                      ...(c.humanIntervention || {}),
                      occurred: false
                    }
                  };
                }
                return c;
              })
            );
          }
          break;

        case 'conversation_status_update':
          if (lastMessage.conversationId && lastMessage.status) {
            setConversations(prev =>
              prev.map(c => {
                if (c.id === lastMessage.conversationId) {
                  return {
                    ...c,
                    status: lastMessage.status,
                    recommendedAction:
                      lastMessage.status === 'resolved'
                        ? 'Resolved'
                        : c.recommendedAction === 'Resolved'
                        ? 'Monitor'
                        : c.recommendedAction,
                    humanIntervention:
                      lastMessage.status === 'resolved' && c.humanIntervention?.occurred
                        ? { ...c.humanIntervention, occurred: false }
                        : c.humanIntervention
                  };
                }
                return c;
              })
            );
          }
          break;

        default:
          break;
      }
    } catch (e) {
      console.error('Error handling WebSocket message in AppDataContext:', e);
    }
  }, [lastMessage]);

  // Actions
  const sendMessage = async (conversationId, text, sender = 'supervisor') => {
    const newMsg = await api.addMessage(conversationId, { text, sender });
    setConversations(prev =>
      prev.map(c => {
        if (c.id === conversationId) {
          return {
            ...c,
            messages: [...(c.messages || []), newMsg]
          };
        }
        return c;
      })
    );
    return newMsg;
  };

  const interveneInConversation = async (conversationId, supervisorId = 'supervisor-001', notes = '') => {
    const res = await api.interveneInConversation(conversationId, supervisorId, notes);
    setConversations(prev =>
      prev.map(c => {
        if (c.id === conversationId) {
          return {
            ...c,
            status: 'escalated',
            humanIntervention: res.intervention || { occurred: true, supervisorId, notes }
          };
        }
        return c;
      })
    );
    return res;
  };

  const releaseIntervention = async (conversationId, supervisorNotes = '') => {
    const res = await api.releaseIntervention(conversationId, supervisorNotes);
    setConversations(prev =>
      prev.map(c => {
        if (c.id === conversationId) {
          return {
            ...c,
            status: 'active',
            supervisorNotes: supervisorNotes || c.supervisorNotes,
            humanIntervention: {
              ...(c.humanIntervention || {}),
              occurred: false
            }
          };
        }
        return c;
      })
    );
    return res;
  };

  const updateConversationStatus = async (conversationId, status) => {
    const res = await api.updateConversationStatus(conversationId, status);
    setConversations(prev =>
      prev.map(c => {
        if (c.id === conversationId) {
          return {
            ...c,
            status,
            recommendedAction:
              status === 'resolved'
                ? 'Resolved'
                : c.recommendedAction === 'Resolved'
                ? 'Monitor'
                : c.recommendedAction,
            humanIntervention:
              status === 'resolved' && c.humanIntervention?.occurred
                ? { ...c.humanIntervention, occurred: false }
                : c.humanIntervention
          };
        }
        return c;
      })
    );
    return res;
  };

  const saveAgentConfig = async (id, config) => {
    const res = await api.updateAgentConfig(id, config);
    setAgents(prev =>
      prev.map(a => (a.id === id ? { ...a, ...res.agent } : a))
    );
    return res;
  };

  const addTemplate = async (templateData) => {
    const res = await api.createTemplate(templateData);
    setTemplates(prev => [res, ...prev]);
    return res;
  };

  const editTemplate = async (id, templateData) => {
    const res = await api.updateTemplate(id, templateData);
    setTemplates(prev => prev.map(t => (t.id === id ? { ...t, ...res } : t)));
    return res;
  };

  const removeTemplate = async (id) => {
    await api.deleteTemplate(id);
    setTemplates(prev => prev.filter(t => t.id !== id));
  };

  const savePresetConfig = async (preset) => {
    const res = await api.savePreset(preset);
    setPresets(prev => [...prev, res.preset]);
    return res;
  };

  return (
    <AppDataContext.Provider
      value={{
        conversations,
        agents,
        templates,
        presets,
        knowledgeBases,
        overviewAnalytics,
        loading,
        error,
        isConnected,
        loadConversations,
        loadAgents,
        loadTemplates,
        loadOverviewAnalytics,
        loadPresets,
        sendMessage,
        interveneInConversation,
        releaseIntervention,
        updateConversationStatus,
        saveAgentConfig,
        addTemplate,
        editTemplate,
        removeTemplate,
        savePresetConfig
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
};

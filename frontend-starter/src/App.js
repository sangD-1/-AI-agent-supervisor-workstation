// src/App.js
import React from 'react';
import { ChakraProvider, Box } from '@chakra-ui/react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import theme from './theme';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import ConversationView from './pages/ConversationView';
import AgentConfig from './pages/AgentConfig';
import TemplateManagement from './pages/TemplateManagement';
import { WebSocketProvider } from './context/WebSocketContext';
import { AppDataProvider } from './context/AppDataContext';

function App() {
  return (
    <ChakraProvider theme={theme}>
      <WebSocketProvider>
        <AppDataProvider>
          <Router>
            <Box minHeight="100vh">
              <Layout>
                <Routes>
                  {/* Dashboard / Overview Screen */}
                  <Route path="/" element={<Dashboard />} />

                  {/* Conversation & Intervention Monitoring */}
                  <Route path="/conversation" element={<ConversationView />} />
                  <Route path="/conversation/:id" element={<ConversationView />} />
                  <Route path="/conversations" element={<ConversationView />} />
                  <Route path="/conversationView" element={<ConversationView />} />

                  {/* Agent Configuration & Control Room */}
                  <Route path="/agent-config" element={<AgentConfig />} />

                  {/* Template Governance & Management */}
                  <Route path="/templates" element={<TemplateManagement />} />
                  <Route path="/analysis" element={<TemplateManagement />} />

                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Layout>
            </Box>
          </Router>
        </AppDataProvider>
      </WebSocketProvider>
    </ChakraProvider>
  );
}

export default App;

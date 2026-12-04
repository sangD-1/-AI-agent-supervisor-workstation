// server.js - Main server file
const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');
const dotenv = require('dotenv');

// Routes
const conversationsRoutes = require('./routes/conversations');
const agentsRoutes = require('./routes/agents');
const knowledgeBaseRoutes = require('./routes/knowledgeBase');
const analyticsRoutes = require('./routes/analytics');
const interveneRoutes = require('./routes/intervene');
const templatesRoutes = require('./routes/templates');
const mockLlmApi = require('./mockLlmApi');
const vectorRoutes = require('./routes/vector');

// Middleware
const errorHandler = require('./middleware/errorHandler');
const requestLogger = require('./middleware/requestLogger');

// WebSocket handlers & Store
const socketHandler = require('./websocket/socketHandler');
const store = require('./data/store');

// Config
dotenv.config();
const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });
const PORT = process.env.PORT || 8080;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/agent-supervisor';

// Middleware setup
app.use(cors());
app.use(bodyParser.json());
app.use(requestLogger);

// API documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// API routes
app.use('/api/conversations', conversationsRoutes);
app.use('/api/agents', agentsRoutes);
app.use('/api/knowledge-base', knowledgeBaseRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/intervene', interveneRoutes);
app.use('/api/templates', templatesRoutes);
app.use('/api/llm', mockLlmApi);
app.use('/api/vector', vectorRoutes);

// Presets route alias
app.use('/api/presets', (req, res, next) => {
  if (req.method === 'GET') {
    return res.json(store.presets);
  }
  if (req.method === 'POST') {
    const { name, agentId, description, parameters, escalationThresholds } = req.body;
    const newPreset = {
      id: `preset-${Date.now()}`,
      name: name || 'Custom Preset',
      agentId: agentId || 'agent-cs-3',
      description: description || 'User custom preset',
      parameters: parameters || {},
      escalationThresholds: escalationThresholds || {},
      createdAt: new Date()
    };
    store.presets.push(newPreset);
    return res.status(201).json({ message: 'Preset created', preset: newPreset });
  }
  next();
});

// Health check endpoint (checked by test-runner)
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date(),
    mongoActive: store.getMongoActive(),
    activeConversations: store.conversations.length
  });
});

// Error handling
app.use(errorHandler);

// WebSocket connection handling
wss.on('connection', socketHandler);

// Start server with Mongo connection attempt & instant fallback
console.log(`[Startup] Connecting to database (${MONGODB_URI})...`);

mongoose.connect(MONGODB_URI, {
  serverSelectionTimeoutMS: 2000,
  connectTimeoutMS: 2000
})
  .then(() => {
    store.setMongoActive(true);
    console.log('[Database] Connected successfully to MongoDB.');
    startHttpServer();
  })
  .catch(err => {
    store.setMongoActive(false);
    console.warn(`[Database Notice] MongoDB not available (${err.message}).`);
    console.log('[Database] Seamlessly activated built-in in-memory fallback store with full seed dataset.');
    startHttpServer();
  });

function startHttpServer() {
  server.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`AI Agent Supervisor Workstation Backend Running`);
    console.log(`Port: ${PORT}`);
    console.log(`API Base: http://localhost:${PORT}`);
    console.log(`API Documentation: http://localhost:${PORT}/api-docs`);
    console.log(`Health Check: http://localhost:${PORT}/health`);
    console.log(`WebSocket Server: ws://localhost:${PORT}`);
    console.log(`=======================================================`);
  });
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    if (store.getMongoActive()) {
      mongoose.connection.close(false, () => {
        console.log('MongoDB connection closed');
        process.exit(0);
      });
    } else {
      process.exit(0);
    }
  });
});

module.exports = { app, server };

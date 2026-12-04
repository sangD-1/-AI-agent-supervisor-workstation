// websocket/socketHandler.js
// WebSocket handler for real-time updates across supervisor workstation

const store = require('../data/store');

// Active WebSocket clients set
const clients = new Set();

/**
 * Broadcast an event payload to all connected WebSocket clients
 * @param {Object} data 
 */
function broadcast(data) {
  const payload = typeof data === 'string' ? data : JSON.stringify(data);
  for (const client of clients) {
    if (client.readyState === 1) { // WebSocket.OPEN
      try {
        client.send(payload);
      } catch (err) {
        console.error('Error broadcasting to client:', err);
      }
    }
  }
}

/**
 * Handles incoming WebSocket connection
 * @param {WebSocket} ws - WebSocket connection
 * @param {http.IncomingMessage} req - HTTP request
 */
function socketHandler(ws, req) {
  clients.add(ws);
  console.log('WebSocket client connected. Total clients:', clients.size);

  // Send initial connection acknowledgement
  ws.send(JSON.stringify({
    type: 'connection',
    message: 'Connected to Agent Supervisor WebSocket server',
    timestamp: new Date()
  }));

  // Periodic heartbeat ping every 30s
  const pingInterval = setInterval(() => {
    if (ws.readyState === ws.OPEN) {
      ws.send(JSON.stringify({ type: 'ping', timestamp: new Date() }));
    }
  }, 30000);

  // Send initial conversation snapshot after a short pause
  setTimeout(() => {
    if (ws.readyState === ws.OPEN) {
      ws.send(JSON.stringify({
        type: 'conversations_update',
        data: store.conversations.map(c => ({
          id: c.id,
          customer: c.customer,
          agent: c.agent,
          status: c.status,
          alertLevel: c.alertLevel,
          startTime: c.startTime,
          metrics: c.metrics,
          tags: c.tags,
          riskScore: c.riskScore,
          queue: c.queue,
          waitTime: c.waitTime,
          recommendedAction: c.recommendedAction,
          humanIntervention: c.humanIntervention
        })),
        timestamp: new Date()
      }));
    }
  }, 500);

  // Handle client messages
  ws.on('message', (message) => {
    try {
      const parsedMessage = JSON.parse(message);

      switch (parsedMessage.type) {
        case 'subscribe':
          handleSubscription(ws, parsedMessage);
          break;
        case 'pong':
          // Heartbeat pong received
          break;
        default:
          console.log('Received WS message:', parsedMessage);
      }
    } catch (error) {
      console.error('Error handling WebSocket message:', error);
    }
  });

  ws.on('close', () => {
    clients.delete(ws);
    clearInterval(pingInterval);
    console.log('WebSocket client disconnected. Total clients:', clients.size);
  });

  ws.on('error', (err) => {
    clients.delete(ws);
    clearInterval(pingInterval);
  });
}

function handleSubscription(ws, message) {
  const { channel } = message;

  ws.send(JSON.stringify({
    type: 'subscription_confirmation',
    channel: channel || 'all',
    message: `Subscribed to ${channel || 'all'}`,
    timestamp: new Date()
  }));
}

// Background simulation ticker for live feed and simulated messages
let simulationInterval = null;
function startBackgroundSimulation() {
  if (simulationInterval) return;

  simulationInterval = setInterval(() => {
    if (clients.size === 0) return;

    const convos = store.conversations;
    if (!convos || convos.length === 0) return;

    const conversation = convos[Math.floor(Math.random() * convos.length)];
    if (!conversation || !conversation.metrics) return;

    // Small chance of new message on an active conversation
    if (Math.random() > 0.6 && conversation.status === 'active') {
      const isCustomer = Math.random() > 0.5;
      const newMsg = {
        sender: isCustomer ? 'customer' : 'agent',
        text: getRandomMessage(isCustomer),
        timestamp: new Date()
      };
      
      // Update memory store
      conversation.messages.push(newMsg);

      broadcast({
        type: 'message_update',
        conversationId: conversation.id,
        message: newMsg,
        timestamp: new Date()
      });
    }

    // Small chance of metrics fluctuation
    if (Math.random() > 0.7) {
      const newSentiment = Math.max(0.1, Math.min(1.0, (conversation.metrics.sentiment || 0.5) + (Math.random() * 0.1 - 0.05)));
      const newResponseTime = Math.max(2, Math.min(30, (conversation.metrics.responseTime || 10) + (Math.random() * 2 - 1)));
      const newConfidence = Math.max(0.3, Math.min(0.99, (conversation.metrics.confidenceScore || 0.8) + (Math.random() * 0.06 - 0.03)));

      conversation.metrics.sentiment = parseFloat(newSentiment.toFixed(2));
      conversation.metrics.responseTime = parseFloat(newResponseTime.toFixed(1));
      conversation.metrics.confidenceScore = parseFloat(newConfidence.toFixed(2));

      broadcast({
        type: 'metrics_update',
        conversationId: conversation.id,
        metrics: conversation.metrics,
        timestamp: new Date()
      });
    }
  }, 8000);
}

startBackgroundSimulation();

function getRandomMessage(isCustomer) {
  const customerMessages = [
    "Could you check if my item has left the warehouse?",
    "Still waiting for an update regarding the refund status.",
    "Thank you, that helps clarify things.",
    "How long will standard delivery take to my postal code?",
    "Can you confirm the return label tracking number?",
    "Is there anything else I need to provide for the claim?"
  ];

  const agentMessages = [
    "I am currently looking up the latest warehouse scan for your order.",
    "The carrier status has been refreshed in our system.",
    "Let me review our guidelines for expedited exceptions.",
    "I've noted this request on your customer profile.",
    "Thank you for your patience while I verify this details."
  ];

  const pool = isCustomer ? customerMessages : agentMessages;
  return pool[Math.floor(Math.random() * pool.length)];
}

module.exports = socketHandler;
module.exports.broadcast = broadcast;

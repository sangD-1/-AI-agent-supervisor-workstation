// routes/conversations.js
const express = require('express');
const router = express.Router();
const Conversation = require('../models/conversation');
const store = require('../data/store');
const { broadcast } = require('../websocket/socketHandler');
const { simulateDelay } = require('../utils/helpers');

// Helper to get conversation from either MongoDB or In-Memory store
async function findConversationById(id) {
  if (store.getMongoActive()) {
    return await Conversation.findOne({ id });
  }
  return store.conversations.find(c => c.id === id || c._id === id);
}

// Get all conversations with pagination and filtering
router.get('/', async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, alertLevel, agentId, search } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    if (store.getMongoActive()) {
      const filter = {};
      if (status && status !== 'all') filter.status = status;
      if (alertLevel && alertLevel !== 'all') filter.alertLevel = alertLevel;
      if (agentId && agentId !== 'all') filter['agent.id'] = agentId;
      if (search) {
        filter.$or = [
          { 'customer.name': { $regex: search, $options: 'i' } },
          { id: { $regex: search, $options: 'i' } },
          { tags: { $in: [new RegExp(search, 'i')] } }
        ];
      }

      const conversations = await Conversation.find(filter)
        .sort({ startTime: -1 })
        .skip(skip)
        .limit(limitNum);

      const total = await Conversation.countDocuments(filter);

      return res.json({
        data: conversations,
        pagination: {
          total,
          page: pageNum,
          pages: Math.ceil(total / limitNum) || 1,
          limit: limitNum
        }
      });
    }

    // In-memory fallback
    let results = [...store.conversations];

    if (status && status !== 'all') {
      results = results.filter(c => c.status === status);
    }
    if (alertLevel && alertLevel !== 'all') {
      results = results.filter(c => c.alertLevel === alertLevel);
    }
    if (agentId && agentId !== 'all') {
      results = results.filter(c => c.agent && (c.agent.id === agentId || c.agent.name === agentId));
    }
    if (search) {
      const q = search.toLowerCase();
      results = results.filter(c => 
        (c.customer?.name && c.customer.name.toLowerCase().includes(q)) ||
        (c.id && c.id.toLowerCase().includes(q)) ||
        (c.caseSummary && c.caseSummary.toLowerCase().includes(q)) ||
        (c.tags && c.tags.some(t => t.toLowerCase().includes(q)))
      );
    }

    const total = results.length;
    const paginated = results.slice(skip, skip + limitNum);

    res.json({
      data: paginated,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum) || 1,
        limit: limitNum
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get a specific conversation by ID
router.get('/:id', async (req, res, next) => {
  try {
    const conversation = await findConversationById(req.params.id);

    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    res.json(conversation);
  } catch (error) {
    next(error);
  }
});

// Add a message to a conversation
router.post('/:id/messages', async (req, res, next) => {
  try {
    const { sender, text } = req.body;

    if (!sender || !text) {
      return res.status(400).json({ message: 'Sender and text are required' });
    }

    const conversation = await findConversationById(req.params.id);

    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    const newMessage = {
      sender,
      text,
      timestamp: new Date()
    };

    conversation.messages = conversation.messages || [];
    conversation.messages.push(newMessage);

    // Update metrics based on message
    if (sender === 'customer' && conversation.metrics) {
      conversation.metrics.sentiment = Math.max(0.1, Math.min(1.0, (conversation.metrics.sentiment || 0.5) - 0.05 + Math.random() * 0.1));
    }

    if (store.getMongoActive() && typeof conversation.save === 'function') {
      await conversation.save();
    }

    // Broadcast message update via WebSocket
    broadcast({
      type: 'message_update',
      conversationId: conversation.id,
      message: newMessage,
      timestamp: new Date()
    });

    res.status(201).json(newMessage);
  } catch (error) {
    next(error);
  }
});

// Update conversation status
router.patch('/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    const conversation = await findConversationById(req.params.id);

    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    conversation.status = status;

    if (status === 'resolved') {
      conversation.endTime = new Date();
      conversation.recommendedAction = 'Resolved';
      if (conversation.humanIntervention?.occurred) {
        conversation.humanIntervention.occurred = false;
        conversation.humanIntervention.releasedAt = new Date();
      }
    } else if (conversation.recommendedAction === 'Resolved') {
      conversation.recommendedAction = 'Monitor';
    }

    if (store.getMongoActive() && typeof conversation.save === 'function') {
      await conversation.save();
    }

    broadcast({
      type: 'conversation_status_update',
      conversationId: conversation.id,
      status,
      timestamp: new Date()
    });

    res.json({ message: 'Status updated', status });
  } catch (error) {
    next(error);
  }
});

// Add tags to a conversation
router.post('/:id/tags', async (req, res, next) => {
  try {
    const { tags } = req.body;

    if (!tags || !Array.isArray(tags)) {
      return res.status(400).json({ message: 'Tags array is required' });
    }

    const conversation = await findConversationById(req.params.id);

    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    conversation.tags = conversation.tags || [];
    const uniqueTags = [...new Set([...conversation.tags, ...tags])];
    conversation.tags = uniqueTags;

    if (store.getMongoActive() && typeof conversation.save === 'function') {
      await conversation.save();
    }

    res.json({ message: 'Tags added', tags: conversation.tags });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

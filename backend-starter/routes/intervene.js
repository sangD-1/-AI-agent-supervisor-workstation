// routes/intervene.js
const express = require('express');
const router = express.Router();
const Conversation = require('../models/conversation');
const store = require('../data/store');
const { broadcast } = require('../websocket/socketHandler');

async function findConversationById(id) {
  if (store.getMongoActive()) {
    return await Conversation.findOne({ id });
  }
  return store.conversations.find(c => c.id === id || c._id === id);
}

// Intervene in a conversation
router.post('/', async (req, res, next) => {
  try {
    const { conversationId, supervisorId = 'supervisor-001', notes = '' } = req.body;

    if (!conversationId) {
      return res.status(400).json({ message: 'Conversation ID is required' });
    }

    const conversation = await findConversationById(conversationId);

    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    conversation.humanIntervention = {
      occurred: true,
      supervisorId: supervisorId || 'supervisor-001',
      timestamp: new Date(),
      notes: notes || 'Supervisor intervened in conversation'
    };

    conversation.status = 'escalated';

    if (store.getMongoActive() && typeof conversation.save === 'function') {
      await conversation.save();
    }

    broadcast({
      type: 'intervention_started',
      conversationId: conversation.id,
      intervention: conversation.humanIntervention,
      timestamp: new Date()
    });

    res.json({
      message: 'Intervention recorded',
      intervention: conversation.humanIntervention
    });
  } catch (error) {
    next(error);
  }
});

// End intervention and return to agent
router.post('/release', async (req, res, next) => {
  try {
    const { conversationId, supervisorNotes = '' } = req.body;

    if (!conversationId) {
      return res.status(400).json({ message: 'Conversation ID is required' });
    }

    const conversation = await findConversationById(conversationId);

    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    // Update status back to active
    conversation.status = 'active';

    if (supervisorNotes) {
      conversation.supervisorNotes = supervisorNotes;
    }

    if (conversation.humanIntervention) {
      conversation.humanIntervention.occurred = false;
      conversation.humanIntervention.releasedAt = new Date();
      if (supervisorNotes) {
        conversation.humanIntervention.releaseNotes = supervisorNotes;
      }
    }

    if (store.getMongoActive() && typeof conversation.save === 'function') {
      await conversation.save();
    }

    broadcast({
      type: 'intervention_released',
      conversationId: conversation.id,
      supervisorNotes,
      timestamp: new Date()
    });

    res.json({ message: 'Intervention released, control returned to agent' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

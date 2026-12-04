// routes/agents.js
const express = require('express');
const router = express.Router();
const Agent = require('../models/agent');
const store = require('../data/store');
const { broadcast } = require('../websocket/socketHandler');

async function findAgentById(id) {
  if (store.getMongoActive()) {
    return await Agent.findOne({ id });
  }
  return store.agents.find(a => a.id === id);
}

// Get all agents
router.get('/', async (req, res, next) => {
  try {
    if (store.getMongoActive()) {
      const agents = await Agent.find();
      return res.json(agents);
    }
    res.json(store.agents);
  } catch (error) {
    next(error);
  }
});

// Get configuration presets
router.get('/presets/all', (req, res) => {
  res.json(store.presets);
});

// Save a new configuration preset
router.post('/presets/save', (req, res) => {
  const { name, agentId, description, parameters, escalationThresholds } = req.body;
  if (!name) {
    return res.status(400).json({ message: 'Preset name is required' });
  }

  const newPreset = {
    id: `preset-${Date.now()}`,
    name,
    agentId: agentId || 'agent-cs-3',
    description: description || 'Custom saved preset',
    parameters: parameters || {},
    escalationThresholds: escalationThresholds || {},
    createdAt: new Date()
  };

  store.presets.push(newPreset);
  res.status(201).json({ message: 'Preset saved successfully', preset: newPreset });
});

// Get a specific agent
router.get('/:id', async (req, res, next) => {
  try {
    const agent = await findAgentById(req.params.id);

    if (!agent) {
      return res.status(404).json({ message: 'Agent not found' });
    }

    res.json(agent);
  } catch (error) {
    next(error);
  }
});

// Update agent configuration
router.patch('/:id/config', async (req, res, next) => {
  try {
    const { parameters, capabilities, knowledgeBases, escalationThresholds, guardrails } = req.body;
    const agent = await findAgentById(req.params.id);

    if (!agent) {
      return res.status(404).json({ message: 'Agent not found' });
    }

    if (parameters) {
      agent.parameters = { ...agent.parameters, ...parameters };
    }

    if (capabilities && Array.isArray(capabilities)) {
      capabilities.forEach(cap => {
        const existing = agent.capabilities.find(c => c.id === cap.id || c.name === cap.name);
        if (existing) {
          existing.enabled = cap.enabled;
        } else {
          agent.capabilities.push(cap);
        }
      });
    }

    if (knowledgeBases && Array.isArray(knowledgeBases)) {
      knowledgeBases.forEach(kb => {
        const existing = agent.knowledgeBases.find(k => k.id === kb.id || k.name === kb.name);
        if (existing) {
          existing.enabled = kb.enabled;
        } else {
          agent.knowledgeBases.push(kb);
        }
      });
    }

    if (escalationThresholds) {
      agent.escalationThresholds = { ...agent.escalationThresholds, ...escalationThresholds };
    }

    if (guardrails) {
      agent.guardrails = { ...agent.guardrails, ...guardrails };
    }

    if (store.getMongoActive() && typeof agent.save === 'function') {
      await agent.save();
    }

    broadcast({
      type: 'agent_update',
      agentId: agent.id,
      data: agent,
      timestamp: new Date()
    });

    res.json({ message: 'Agent configuration updated', agent });
  } catch (error) {
    next(error);
  }
});

// Get agent performance metrics
router.get('/:id/metrics', async (req, res, next) => {
  try {
    const agent = await findAgentById(req.params.id);

    if (!agent) {
      return res.status(404).json({ message: 'Agent not found' });
    }

    const metrics = agent.metrics || {
      conversations: 2456,
      avgResponseTime: 12.7,
      satisfaction: 0.86,
      escalationRate: 0.16,
      topIssues: [
        { name: "Shipping Delays", count: 587 },
        { name: "Order Status", count: 423 },
        { name: "Payment Issues", count: 312 }
      ]
    };

    res.json(metrics);
  } catch (error) {
    next(error);
  }
});

module.exports = router;

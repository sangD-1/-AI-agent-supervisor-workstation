// routes/knowledgeBase.js
const express = require('express');
const router = express.Router();
const KnowledgeBase = require('../models/knowledgeBase');
const store = require('../data/store');

// GET /api/knowledge-base
router.get('/', async (_req, res, next) => {
  try {
    if (store.getMongoActive()) {
      const list = await KnowledgeBase.find();
      return res.json(list);
    }
    res.json(store.knowledgeBases);
  } catch (err) {
    next(err);
  }
});

// GET /api/knowledge-base/:id
router.get('/:id', async (req, res, next) => {
  try {
    if (store.getMongoActive()) {
      const kb = await KnowledgeBase.findOne({ id: req.params.id });
      if (!kb) return res.status(404).json({ message: 'Knowledge base not found' });
      return res.json(kb);
    }
    const kb = store.knowledgeBases.find(k => k.id === req.params.id);
    if (!kb) return res.status(404).json({ message: 'Knowledge base not found' });
    res.json(kb);
  } catch (err) {
    next(err);
  }
});

module.exports = router;

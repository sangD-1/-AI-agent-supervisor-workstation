// routes/templates.js
const express = require('express');
const router = express.Router();
const ResponseTemplate = require('../models/responseTemplate');
const store = require('../data/store');
const { v4: uuidv4 } = require('uuid');

// Helper to extract {{variable}} or <variable> from content
function extractVariables(content) {
  const vars = [];
  const regexDoubleBraces = /\{\{([^}]+)\}\}/g;
  const regexAngleBrackets = /<([^>]+)>/g;

  let match;
  while ((match = regexDoubleBraces.exec(content)) !== null) {
    const name = match[1].trim();
    if (!vars.some(v => v.name === name)) {
      vars.push({ name, description: `Placeholder for ${name}` });
    }
  }

  while ((match = regexAngleBrackets.exec(content)) !== null) {
    const name = match[1].trim();
    if (!vars.some(v => v.name === name)) {
      vars.push({ name, description: `Placeholder for ${name}` });
    }
  }

  return vars;
}

// Get all response templates
router.get('/', async (req, res, next) => {
  try {
    const { shared, category, search } = req.query;

    if (store.getMongoActive()) {
      const filter = {};
      if (shared !== undefined) filter.isShared = shared === 'true';
      if (category && category !== 'all') filter.category = new RegExp(category, 'i');
      if (search) {
        filter.$or = [
          { name: { $regex: search, $options: 'i' } },
          { content: { $regex: search, $options: 'i' } }
        ];
      }

      const templates = await ResponseTemplate.find(filter).sort({ createdAt: -1 });
      return res.json(templates);
    }

    // In-memory fallback
    let results = [...store.templates];

    if (shared !== undefined) {
      const isSharedBool = shared === 'true';
      results = results.filter(t => t.isShared === isSharedBool);
    }
    if (category && category !== 'all') {
      results = results.filter(t => t.category.toLowerCase() === category.toLowerCase() || t.journey?.toLowerCase() === category.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      results = results.filter(t =>
        t.name.toLowerCase().includes(q) ||
        (t.title && t.title.toLowerCase().includes(q)) ||
        t.content.toLowerCase().includes(q)
      );
    }

    res.json(results);
  } catch (error) {
    next(error);
  }
});

// Create a new template
router.post('/', async (req, res, next) => {
  try {
    const { name, title, category, content, variables, isShared = false, channel = 'Chat', journey = 'Onboarding' } = req.body;

    if (!name || !content) {
      return res.status(400).json({ message: 'Name and content are required' });
    }

    const detectedVars = (variables && variables.length > 0) ? variables : extractVariables(content);

    const templateData = {
      id: `template-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name,
      title: title || name,
      category: category || 'general',
      content,
      variables: detectedVars,
      createdBy: req.body.createdBy || 'supervisor-001',
      isShared: Boolean(isShared),
      channel: channel || 'Chat',
      journey: journey || 'Onboarding',
      usesCount: 0,
      isStarred: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    if (store.getMongoActive()) {
      const newTemplate = new ResponseTemplate(templateData);
      await newTemplate.save();
      return res.status(201).json(newTemplate);
    }

    store.templates.unshift(templateData);
    res.status(201).json(templateData);
  } catch (error) {
    next(error);
  }
});

// Get a single template by ID
router.get('/:id', async (req, res, next) => {
  try {
    if (store.getMongoActive()) {
      const template = await ResponseTemplate.findOne({ id: req.params.id });
      if (!template) {
        return res.status(404).json({ message: 'Template not found' });
      }
      return res.json(template);
    }

    const template = store.templates.find(t => t.id === req.params.id);
    if (!template) {
      return res.status(404).json({ message: 'Template not found' });
    }

    res.json(template);
  } catch (error) {
    next(error);
  }
});

// Update a template
router.patch('/:id', async (req, res, next) => {
  try {
    const { name, title, category, content, variables, isShared, channel, journey, isStarred } = req.body;

    if (store.getMongoActive()) {
      const template = await ResponseTemplate.findOne({ id: req.params.id });
      if (!template) {
        return res.status(404).json({ message: 'Template not found' });
      }

      if (name) template.name = name;
      if (title) template.title = title;
      if (category) template.category = category;
      if (content) {
        template.content = content;
        template.variables = (variables && variables.length > 0) ? variables : extractVariables(content);
      }
      if (isShared !== undefined) template.isShared = isShared;
      if (channel) template.channel = channel;
      if (journey) template.journey = journey;
      if (isStarred !== undefined) template.isStarred = isStarred;
      template.updatedAt = new Date();

      await template.save();
      return res.json(template);
    }

    const index = store.templates.findIndex(t => t.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ message: 'Template not found' });
    }

    const existing = store.templates[index];
    const updated = {
      ...existing,
      ...(name && { name }),
      ...(title && { title }),
      ...(category && { category }),
      ...(content && {
        content,
        variables: (variables && variables.length > 0) ? variables : extractVariables(content)
      }),
      ...(isShared !== undefined && { isShared }),
      ...(channel && { channel }),
      ...(journey && { journey }),
      ...(isStarred !== undefined && { isStarred }),
      updatedAt: new Date()
    };

    store.templates[index] = updated;
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

// Delete a template
router.delete('/:id', async (req, res, next) => {
  try {
    if (store.getMongoActive()) {
      const result = await ResponseTemplate.deleteOne({ id: req.params.id });
      if (result.deletedCount === 0) {
        return res.status(404).json({ message: 'Template not found' });
      }
      return res.json({ message: 'Template deleted successfully' });
    }

    const index = store.templates.findIndex(t => t.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ message: 'Template not found' });
    }

    store.templates.splice(index, 1);
    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

// routes/vector.js
const express = require('express');
const router = express.Router();
const store = require('../data/store');

// Search knowledge base
router.post('/search', (req, res) => {
  const { query = '', knowledgeBases = [], limit = 3 } = req.body;

  const mockSnippets = [
    {
      text: "For delays exceeding 3 business days beyond the original estimate: Offer 10% refund on shipping costs and provide expedited shipping on next order.",
      source: "Customer Service Guidelines",
      section: "Issue Handling Protocols > Shipping and Delivery Issues > Delayed Shipments",
      relevance: 0.92
    },
    {
      text: "Shipping Carrier Status Lookup is integrated with Order Management System to provide real-time tracking information.",
      source: "Customer Service Guidelines",
      section: "Tools and Resources > Reference Materials",
      relevance: 0.78
    },
    {
      text: "For shipping delays affecting gift deliveries during holiday season (November 15 - January 15), agents are authorized to offer additional compensation flexibility.",
      source: "Customer Service Guidelines",
      section: "Special Circumstances > Seasonal Adjustments",
      relevance: 0.75
    },
    {
      text: "Return requests within 30 days of receipt are eligible for full refund or direct exchange if the item is in original condition.",
      source: "Return Policy",
      section: "Eligibility Guidelines > Standard Return Window",
      relevance: 0.88
    }
  ];

  let results = mockSnippets;
  if (query) {
    const q = query.toLowerCase();
    results = mockSnippets.filter(s => s.text.toLowerCase().includes(q) || s.section.toLowerCase().includes(q) || s.source.toLowerCase().includes(q));
    if (results.length === 0) results = mockSnippets.slice(0, limit);
  }

  res.json({ results: results.slice(0, limit) });
});

// Get Knowledge Base Content
router.get('/kb/:id', (req, res) => {
  const kb = store.knowledgeBases.find(k => k.id === req.params.id) || {
    id: req.params.id,
    name: "Standard Policy",
    content: "# Standard Operating Guidelines\n\nAll customer inquiries must be resolved empathetically and promptly in accordance with service level agreements."
  };

  res.json({
    id: kb.id,
    name: kb.name,
    content: kb.content || `# ${kb.name}\n\nStandard documentation guidelines and policies for ${kb.name}.`
  });
});

module.exports = router;

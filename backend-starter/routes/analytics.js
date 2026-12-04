// routes/analytics.js
const express = require('express');
const router = express.Router();
const store = require('../data/store');

// Helper to generate current analytics overview
const getAnalyticsPayload = () => {
  const convs = store.conversations;
  const activeCount = convs.filter(c => c.status === 'active').length;
  const escalatedCount = convs.filter(c => c.status === 'escalated' || c.humanIntervention?.occurred).length;
  const escalationRate = convs.length > 0 ? parseFloat((escalatedCount / convs.length).toFixed(2)) : 0.14;

  const avgSentiment = convs.length > 0
    ? parseFloat((convs.reduce((sum, c) => sum + (c.metrics?.sentiment || 0.7), 0) / convs.length).toFixed(2))
    : 0.75;

  const avgResponseTime = convs.length > 0
    ? parseFloat((convs.reduce((sum, c) => sum + (c.metrics?.responseTime || 12), 0) / convs.length).toFixed(1))
    : 12.4;

  return {
    activeConversations: activeCount,
    avgResponseTime,
    avgSentiment,
    escalationRate,
    metrics: {
      activeLoad: (1280 + activeCount).toLocaleString(),
      slaAtRisk: Math.max(12, escalatedCount * 3 + 15).toString(),
      aiContainment: "73.4%",
      avgHandleTime: "06:18",
      csat: (8.2 + (avgSentiment * 0.6)).toFixed(1)
    },
    queueHealth: [
      { name: "Returns & refunds", percentage: 92, status: "critical", color: "red" },
      { name: "Order tracking", percentage: 76, status: "watch", color: "orange" },
      { name: "Product support", percentage: 61, status: "watch", color: "blue" },
      { name: "Account access", percentage: 34, status: "healthy", color: "green" }
    ],
    criticalSignals: [
      {
        id: "sig-1",
        title: "SLA breach cluster",
        description: "Returns queue • 9 conversations",
        severity: "critical",
        color: "red"
      },
      {
        id: "sig-2",
        title: "Sentiment anomaly",
        description: "North America • -18% in 10 min",
        severity: "warning",
        color: "orange"
      },
      {
        id: "sig-3",
        title: "Agent degradation",
        description: "CSR Agent v4.2 • Fallback rate 24%",
        severity: "warning",
        color: "orange"
      }
    ],
    liveSupervisorFeed: [
      { id: "feed-1", time: "11:42:18", event: "Takeover approved", details: "Elena V. • by Neha P.", type: "takeover" },
      { id: "feed-2", time: "11:41:53", event: "Knowledge fallback", details: "CSR-Returns • policy gap", type: "fallback" },
      { id: "feed-3", time: "11:40:26", event: "SLA alert raised", details: "Returns • 9 conversations", type: "alert" },
      { id: "feed-4", time: "11:39:11", event: "Template inserted", details: "Refund delay v3 • Marcus L.", type: "template" },
      { id: "feed-5", time: "11:37:45", event: "Agent version routed", details: "CSR-Tech v4.3 • 20% traffic", type: "routing" },
      { id: "feed-6", time: "11:35:09", event: "QA sample flagged", details: "Low empathy score • #84211", type: "qa" }
    ],
    trends: {
      volumeAndSla: [
        { time: "11:00", live: 420, slaExposure: 180 },
        { time: "11:05", live: 510, slaExposure: 230 },
        { time: "11:10", live: 480, slaExposure: 210 },
        { time: "11:15", live: 690, slaExposure: 340 },
        { time: "11:20", live: 850, slaExposure: 390 },
        { time: "11:25", live: 780, slaExposure: 320 },
        { time: "11:30", live: 940, slaExposure: 430 },
        { time: "11:35", live: 1120, slaExposure: 520 },
        { time: "11:40", live: 1040, slaExposure: 470 }
      ],
      conversations: [
        { date: "2025-10-01", count: 1245 },
        { date: "2025-10-02", count: 1187 },
        { date: "2025-10-03", count: 1302 }
      ],
      responseTime: [
        { date: "2025-10-01", value: 12.3 },
        { date: "2025-10-02", value: 11.9 },
        { date: "2025-10-03", value: 13.1 }
      ],
      sentiment: [
        { date: "2025-10-01", value: 0.87 },
        { date: "2025-10-02", value: 0.89 },
        { date: "2025-10-03", value: 0.86 }
      ],
      escalations: [
        { date: "2025-10-01", value: 0.15 },
        { date: "2025-10-02", value: 0.12 },
        { date: "2025-10-03", value: 0.18 }
      ]
    }
  };
};

// Server-Sent Events (SSE) Endpoint for real-time dashboard metrics (2-second interval)
router.get('/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (res.flushHeaders) res.flushHeaders();

  const sendEvent = () => {
    const payload = getAnalyticsPayload();
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  sendEvent();
  const timer = setInterval(sendEvent, 2000);

  req.on('close', () => {
    clearInterval(timer);
    res.end();
  });
});

// Overview Analytics (HTTP GET)
router.get('/overview', (req, res) => {
  res.json(getAnalyticsPayload());
});

// Agent Analytics
router.get('/agents', (req, res) => {
  res.json({
    agents: store.agents.map(a => ({
      id: a.id,
      name: a.name,
      conversations: a.metrics?.conversations || 1500,
      avgResponseTime: a.metrics?.avgResponseTime || 12.5,
      satisfaction: a.metrics?.satisfaction || 0.88,
      escalationRate: a.metrics?.escalationRate || 0.14,
      topIssues: a.metrics?.topIssues || []
    })),
    trends: {
      conversations: [
        { date: "2025-10-01", "agent-cs-1": 245, "agent-cs-2": 187, "agent-cs-3": 156 },
        { date: "2025-10-02", "agent-cs-1": 253, "agent-cs-2": 201, "agent-cs-3": 142 },
        { date: "2025-10-03", "agent-cs-1": 267, "agent-cs-2": 193, "agent-cs-3": 167 }
      ]
    }
  });
});

// Issues Analytics
router.get('/issues', (req, res) => {
  res.json({
    topIssues: [
      { name: "Shipping Delays", count: 587, percentage: 34.4 },
      { name: "Refund Status", count: 423, percentage: 24.8 },
      { name: "Account Lockout", count: 312, percentage: 18.3 },
      { name: "Return Requests", count: 276, percentage: 16.2 }
    ],
    categories: {
      shipping: { count: 825, percentage: 34.4 },
      orders: { count: 543, percentage: 22.6 },
      returns: { count: 480, percentage: 20.0 }
    }
  });
});

// General root analytics
router.get('/', (req, res) => {
  res.json({
    conversations: store.conversations,
    agents: store.agents,
    daily: [
      { date: "2025-10-01", volume: 1245, satisfaction: 0.87 },
      { date: "2025-10-02", volume: 1187, satisfaction: 0.89 },
      { date: "2025-10-03", volume: 1302, satisfaction: 0.86 }
    ]
  });
});

module.exports = router;

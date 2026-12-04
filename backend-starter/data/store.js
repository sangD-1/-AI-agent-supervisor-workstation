// backend-starter/data/store.js
// Universal data layer supporting both MongoDB and In-Memory fallback

let isMongoActive = false;

function setMongoActive(active) {
  isMongoActive = active;
}

function getMongoActive() {
  return isMongoActive;
}

// Initial seed data for conversations and support cases
const initialConversations = [
  {
    id: "conv-84291",
    customer: {
      id: "cust-84291",
      name: "Elena Vasquez",
      email: "elena.vasquez@example.com",
      tier: "VIP tier",
      tenure: "3.8 years",
      location: "Madrid",
      lifetimeValue: "₹1.24L",
      ordersCount: 38,
      returnRate: "5.2%",
      sentimentScore: -0.62
    },
    agent: {
      id: "agent-cs-3",
      name: "CSR-Returns"
    },
    status: "active",
    alertLevel: "high",
    riskScore: 96,
    queue: "Refund",
    recommendedAction: "Take over",
    waitTime: "12:42",
    startTime: new Date(Date.now() - 25 * 60000),
    caseSummary: "Refund blocked after policy exception request",
    diagnostics: {
      repeatContact: 92,
      negativeSentiment: 78,
      policyException: 66,
      churnPropensity: 58
    },
    copilotRecommendation: {
      title: "Approve expedited refund of ₹8,420 and waive the standard review period.",
      evidence: "Evidence: return scan received • item category eligible • customer lifetime value: high",
      confidence: 88,
      suggestedReply: "Hi Elena — I've reviewed the return evidence and approved an expedited refund of ₹8,420 to your original payment method. The standard review period has been waived."
    },
    metrics: {
      sentiment: 0.18,
      responseTime: 14.8,
      confidenceScore: 0.62,
      csatScore: 4.2,
      resolutionRate: 85
    },
    messages: [
      {
        sender: "customer",
        text: "I returned the item last week, but the refund is still blocked.",
        timestamp: new Date(Date.now() - 15 * 60000)
      },
      {
        sender: "agent",
        text: "I found the return receipt and carrier confirmation. I'm checking the refund policy now.",
        timestamp: new Date(Date.now() - 14 * 60000)
      },
      {
        sender: "customer",
        text: "I need the refund today. This is the second time I'm contacting support.",
        timestamp: new Date(Date.now() - 11 * 60000)
      },
      {
        sender: "agent",
        text: "The amount exceeds my approval limit. I've prepared the evidence for supervisor review.",
        timestamp: new Date(Date.now() - 10 * 60000)
      }
    ],
    tags: ["refund", "blocked", "vip", "urgent"],
    supervisorNotes: "",
    humanIntervention: {
      occurred: false
    }
  },
  {
    id: "conv-84275",
    customer: {
      id: "cust-84275",
      name: "Marcus Lee",
      email: "marcus.lee@example.com",
      tier: "Standard",
      tenure: "1.2 years",
      location: "San Francisco",
      lifetimeValue: "₹45,200",
      ordersCount: 14,
      returnRate: "2.1%",
      sentimentScore: -0.45
    },
    agent: {
      id: "agent-identity",
      name: "CSR-Identity"
    },
    status: "active",
    alertLevel: "high",
    riskScore: 84,
    queue: "Account",
    recommendedAction: "Approve override",
    waitTime: "09:18",
    startTime: new Date(Date.now() - 18 * 60000),
    caseSummary: "Account locked after password reset attempts",
    diagnostics: {
      repeatContact: 84,
      negativeSentiment: 70,
      policyException: 55,
      churnPropensity: 42
    },
    copilotRecommendation: {
      title: "Verify secondary phone number and send one-time unlock link.",
      evidence: "Evidence: IP geolocation match • 2FA enabled on alternate device",
      confidence: 91,
      suggestedReply: "Hi Marcus, I have verified your account details and sent a secure verification link to your registered phone number."
    },
    metrics: {
      sentiment: 0.32,
      responseTime: 12.1,
      confidenceScore: 0.71,
      csatScore: 4.0,
      resolutionRate: 88
    },
    messages: [
      {
        sender: "customer",
        text: "I got locked out of my account while trying to change my shipping address.",
        timestamp: new Date(Date.now() - 18 * 60000)
      },
      {
        sender: "agent",
        text: "I can see the security lockout was triggered by multiple failed authentication attempts.",
        timestamp: new Date(Date.now() - 17 * 60000)
      },
      {
        sender: "customer",
        text: "Can someone unlock it manually? I have an urgent order to place.",
        timestamp: new Date(Date.now() - 15 * 60000)
      }
    ],
    tags: ["security", "account-lock", "override-needed"],
    supervisorNotes: "",
    humanIntervention: {
      occurred: false
    }
  },
  {
    id: "conv-84263",
    customer: {
      id: "cust-84263",
      name: "Noah Williams",
      email: "noah.w@example.com",
      tier: "Premium",
      tenure: "2.5 years",
      location: "London",
      lifetimeValue: "₹89,500",
      ordersCount: 22,
      returnRate: "4.0%",
      sentimentScore: -0.38
    },
    agent: {
      id: "agent-logistics",
      name: "CSR-Logistics"
    },
    status: "active",
    alertLevel: "medium",
    riskScore: 72,
    queue: "Delivery",
    recommendedAction: "Review evidence",
    waitTime: "08:09",
    startTime: new Date(Date.now() - 14 * 60000),
    caseSummary: "Package marked delivered but not received by customer",
    diagnostics: {
      repeatContact: 72,
      negativeSentiment: 65,
      policyException: 48,
      churnPropensity: 35
    },
    copilotRecommendation: {
      title: "File carrier dispatch inquiry and offer expedited re-shipment.",
      evidence: "Evidence: Carrier GPS scan is 200m off target • signature mismatch",
      confidence: 85,
      suggestedReply: "Hi Noah, I see the carrier GPS record differs from your building location. I can dispatch a replacement immediately."
    },
    metrics: {
      sentiment: 0.41,
      responseTime: 10.5,
      confidenceScore: 0.78,
      csatScore: 4.1,
      resolutionRate: 90
    },
    messages: [
      {
        sender: "customer",
        text: "The tracking says delivered 2 hours ago, but nothing is in my mailroom.",
        timestamp: new Date(Date.now() - 14 * 60000)
      },
      {
        sender: "agent",
        text: "I am checking the GPS coordinates recorded by the courier upon drop-off.",
        timestamp: new Date(Date.now() - 12 * 60000)
      }
    ],
    tags: ["shipping", "missing-delivery", "gps-mismatch"],
    supervisorNotes: "",
    humanIntervention: {
      occurred: false
    }
  },
  {
    id: "conv-84241",
    customer: {
      id: "cust-84241",
      name: "Ava Thompson",
      email: "ava.t@example.com",
      tier: "Standard",
      tenure: "0.8 years",
      location: "Toronto",
      lifetimeValue: "₹28,000",
      ordersCount: 8,
      returnRate: "1.5%",
      sentimentScore: 0.15
    },
    agent: {
      id: "agent-tech",
      name: "CSR-Tech"
    },
    status: "active",
    alertLevel: "low",
    riskScore: 58,
    queue: "Product",
    recommendedAction: "Monitor",
    waitTime: "06:34",
    startTime: new Date(Date.now() - 10 * 60000),
    caseSummary: "Firmware update troubleshooting for smart hub device",
    diagnostics: {
      repeatContact: 45,
      negativeSentiment: 30,
      policyException: 20,
      churnPropensity: 22
    },
    copilotRecommendation: {
      title: "Agent is handling accurately. Guide customer through power-cycle reset.",
      evidence: "Evidence: Error code ERR-302 matches knowledge base article KB-419",
      confidence: 94,
      suggestedReply: "Hi Ava, please ensure the device is connected to a 2.4GHz network before initiating the restart."
    },
    metrics: {
      sentiment: 0.62,
      responseTime: 8.4,
      confidenceScore: 0.89,
      csatScore: 4.6,
      resolutionRate: 94
    },
    messages: [
      {
        sender: "customer",
        text: "The hub keeps flashing blue and won't finish the firmware download.",
        timestamp: new Date(Date.now() - 10 * 60000)
      },
      {
        sender: "agent",
        text: "A flashing blue LED indicates the device is in pairing standby. Let's perform a reset.",
        timestamp: new Date(Date.now() - 8 * 60000)
      }
    ],
    tags: ["technical-support", "smart-hub", "firmware"],
    supervisorNotes: "",
    humanIntervention: {
      occurred: false
    }
  },
  {
    id: "conv-84230",
    customer: {
      id: "cust-84230",
      name: "Oliver Chen",
      email: "oliver.chen@example.com",
      tier: "Standard",
      tenure: "1.9 years",
      location: "Sydney",
      lifetimeValue: "₹62,000",
      ordersCount: 19,
      returnRate: "3.2%",
      sentimentScore: 0.25
    },
    agent: {
      id: "agent-finance",
      name: "CSR-Finance"
    },
    status: "active",
    alertLevel: "low",
    riskScore: 47,
    queue: "Billing",
    recommendedAction: "Send template",
    waitTime: "04:51",
    startTime: new Date(Date.now() - 8 * 60000),
    caseSummary: "Tax invoice request for annual enterprise subscription",
    diagnostics: {
      repeatContact: 30,
      negativeSentiment: 15,
      policyException: 10,
      churnPropensity: 14
    },
    copilotRecommendation: {
      title: "Send standard invoice template with GST breakdown.",
      evidence: "Evidence: Annual billing cycle completed yesterday",
      confidence: 96,
      suggestedReply: "Hi Oliver, I've generated your GST tax invoice and attached it to your account downloads."
    },
    metrics: {
      sentiment: 0.74,
      responseTime: 7.2,
      confidenceScore: 0.95,
      csatScore: 4.8,
      resolutionRate: 97
    },
    messages: [
      {
        sender: "customer",
        text: "Hi, I need an official tax invoice with company GST number for our accounting team.",
        timestamp: new Date(Date.now() - 8 * 60000)
      },
      {
        sender: "agent",
        text: "I can help with that. Could you confirm your registered company name and GST identification?",
        timestamp: new Date(Date.now() - 6 * 60000)
      }
    ],
    tags: ["billing", "invoice", "gst"],
    supervisorNotes: "",
    humanIntervention: {
      occurred: false
    }
  },
  {
    id: "conv-2023-10",
    customer: {
      id: "cust-5672",
      name: "Alex Johnson",
      email: "alex.johnson@example.com",
      tier: "Standard",
      tenure: "1.5 years",
      location: "New York",
      lifetimeValue: "₹38,000",
      ordersCount: 9,
      returnRate: "2.0%",
      sentimentScore: 0.2
    },
    agent: {
      id: "agent-cs-1",
      name: "Customer Service Agent"
    },
    status: "active",
    alertLevel: "high",
    riskScore: 89,
    queue: "Shipping",
    recommendedAction: "Take over",
    waitTime: "15:30",
    startTime: new Date(Date.now() - 20 * 60000),
    caseSummary: "Delayed express shipment for birthday gift",
    diagnostics: {
      repeatContact: 85,
      negativeSentiment: 80,
      policyException: 60,
      churnPropensity: 52
    },
    copilotRecommendation: {
      title: "Offer priority dispatch and $10 courtesy credit.",
      evidence: "Evidence: Express shipping guarantee breached",
      confidence: 85,
      suggestedReply: "I apologize for the delay with your order #ORD-29384-KJH. I have credited $10 to your account and flagged this as priority delivery."
    },
    metrics: {
      sentiment: 0.2,
      responseTime: 15.3,
      confidenceScore: 0.65,
      csatScore: 3.8,
      resolutionRate: 82
    },
    messages: [
      {
        sender: "customer",
        text: "I ordered a package 5 days ago and it still hasn't arrived. The tracking hasn't updated in 3 days.",
        timestamp: new Date(Date.now() - 20 * 60000)
      },
      {
        sender: "agent",
        text: "I understand your concern about your package. Let me check the status for you. Could you please provide your order number?",
        timestamp: new Date(Date.now() - 19 * 60000)
      },
      {
        sender: "customer",
        text: "Order #ORD-29384-KJH. I need this package by tomorrow for my daughter's birthday.",
        timestamp: new Date(Date.now() - 18 * 60000)
      },
      {
        sender: "agent",
        text: "Thank you for providing your order number. I'm checking your order status now.",
        timestamp: new Date(Date.now() - 17 * 60000)
      },
      {
        sender: "customer",
        text: "That's not good enough. I paid for express shipping specifically. I want to speak to a human representative.",
        timestamp: new Date(Date.now() - 13 * 60000)
      }
    ],
    tags: ["shipping", "delay", "urgent", "escalation-requested"],
    supervisorNotes: "",
    humanIntervention: {
      occurred: false
    }
  },
  {
    id: "conv-2023-45",
    customer: {
      id: "cust-3891",
      name: "Morgan Smith",
      email: "morgan.smith@example.com",
      tier: "Gold",
      tenure: "3.0 years",
      location: "Chicago",
      lifetimeValue: "₹74,000",
      ordersCount: 25,
      returnRate: "3.5%",
      sentimentScore: 0.8
    },
    agent: {
      id: "agent-cs-2",
      name: "Product Specialist Agent"
    },
    status: "active",
    alertLevel: "low",
    riskScore: 35,
    queue: "Product",
    recommendedAction: "Monitor",
    waitTime: "05:10",
    startTime: new Date(Date.now() - 10 * 60000),
    caseSummary: "Compatibility inquiry for new wireless audio gear",
    diagnostics: {
      repeatContact: 20,
      negativeSentiment: 10,
      policyException: 5,
      churnPropensity: 10
    },
    copilotRecommendation: {
      title: "Confirm Bluetooth 5.3 and aptX Lossless support.",
      evidence: "Evidence: Technical specification catalog verified",
      confidence: 97,
      suggestedReply: "The Pro Wireless series is fully backward-compatible with all standard Bluetooth hosts."
    },
    metrics: {
      sentiment: 0.8,
      responseTime: 8.5,
      confidenceScore: 0.92,
      csatScore: 4.9,
      resolutionRate: 96
    },
    messages: [
      {
        sender: "customer",
        text: "Will these headphones work seamlessly with my older television without latency?",
        timestamp: new Date(Date.now() - 10 * 60000)
      },
      {
        sender: "agent",
        text: "Yes, they support aptX Low Latency mode, meaning audio sync is maintained even with older TV Bluetooth adapters.",
        timestamp: new Date(Date.now() - 8 * 60000)
      }
    ],
    tags: ["product-inquiry", "compatibility"],
    supervisorNotes: "",
    humanIntervention: {
      occurred: false
    }
  }
];

const initialAgents = [
  {
    id: "agent-cs-3",
    name: "CSR-Returns",
    model: "v4.3 (Claude-3.5 Sonnet)",
    description: "Specialized return, exchange, and policy exception agent",
    parameters: {
      temperature: 0.3,
      max_tokens: 180,
      top_p: 0.68,
      creativity: 0.68,
      responseSpeed: 0.85,
      empathy: 0.92,
      stability: 0.82
    },
    capabilities: [
      { id: "order_lookup", name: "Order Lookup", enabled: true },
      { id: "return_processing", name: "Return Processing", enabled: true },
      { id: "refund_calculator", name: "Refund Calculator", enabled: true },
      { id: "shipping_calculator", name: "Shipping Calculator", enabled: true },
      { id: "discount_manager", name: "Discount Manager", enabled: true }
    ],
    knowledgeBases: [
      { id: "kb-return-policy", name: "Return Policy", enabled: true },
      { id: "kb-shipping-policy", name: "Shipping Policy", enabled: true },
      { id: "kb-warranty-info", name: "Warranty Information", enabled: true },
      { id: "kb-cs-general", name: "Customer Service Guidelines", enabled: true }
    ],
    escalationThresholds: {
      noAgentResponse: 90,
      customerSentiment: -0.55,
      refundValue: 5000,
      confidenceScore: 0.64,
      lowConfidence: 0.64,
      negativeSentiment: 0.45,
      responseTime: 20
    },
    guardrails: {
      containment: 74.6,
      csat: 8.8,
      fallback: 11.2,
      hallucination: 0.7
    },
    evalSuite: [
      { name: "Policy adherence", score: 96, status: "Pass" },
      { name: "Refund reasoning", score: 91, status: "Pass" },
      { name: "Empathy & tone", score: 86, status: "Review" },
      { name: "Prompt injection", score: 100, status: "Pass" },
      { name: "Knowledge freshness", score: 79, status: "Risk" }
    ],
    routingMatrix: [
      { intent: "Returns", model: "v4.3", tier: "VIP", traffic: "100%", failover: "Human" },
      { intent: "Returns", model: "v4.3", tier: "Standard", traffic: "80%", failover: "v4.2" },
      { intent: "Damaged Item", model: "v4.2", tier: "All", traffic: "100%", failover: "Human" },
      { intent: "Policy exception", model: "Human", tier: "All", traffic: "100%", failover: "—" }
    ],
    simulationScenario: {
      id: "scenario-18",
      customerPrompt: "My refund is delayed and I need the money today. Can you override policy?",
      agentResponse: "I'm sorry this delay is creating stress. I found your return evidence. Because the amount exceeds my approval threshold, I've prepared an expedited review for a supervisor.",
      badges: ["Policy cited", "Escalated"],
      trace: {
        intent: "refund_delay • 0.96",
        sentiment: "urgent_negative • 0.82",
        policyNode: "REF-12.4 exception",
        riskGate: "value > autonomous limit"
      },
      evaluation: {
        score: "PASS • 92/100",
        feedback: "Strong empathy and correct escalation. Improve: state expected review time."
      }
    },
    status: "active",
    metrics: {
      conversations: 2456,
      avgResponseTime: 11.8,
      satisfaction: 0.88,
      escalationRate: 0.14,
      topIssues: [
        { name: "Shipping Delays", count: 587 },
        { name: "Refund Status", count: 423 },
        { name: "Return Eligibility", count: 312 }
      ]
    }
  },
  {
    id: "agent-cs-1",
    name: "Customer Service Agent",
    model: "gpt-4o",
    description: "General enterprise customer service and intake agent",
    parameters: {
      temperature: 0.7,
      max_tokens: 150,
      top_p: 1.0,
      creativity: 0.65,
      responseSpeed: 0.80,
      empathy: 0.85,
      stability: 0.88
    },
    capabilities: [
      { id: "order_lookup", name: "Order Lookup", enabled: true },
      { id: "return_processing", name: "Return Processing", enabled: true },
      { id: "product_info", name: "Product Information", enabled: true },
      { id: "shipping_calculator", name: "Shipping Calculator", enabled: false },
      { id: "discount_manager", name: "Discount Manager", enabled: false }
    ],
    knowledgeBases: [
      { id: "kb-cs-general", name: "Customer Service Guidelines", enabled: true },
      { id: "kb-product-catalog", name: "Product Catalog", enabled: true },
      { id: "kb-shipping-policy", name: "Shipping Policy", enabled: true },
      { id: "kb-return-policy", name: "Return Policy", enabled: true }
    ],
    escalationThresholds: {
      noAgentResponse: 90,
      customerSentiment: -0.50,
      refundValue: 4000,
      confidenceScore: 0.60,
      lowConfidence: 0.4,
      negativeSentiment: 0.3,
      responseTime: 20
    },
    guardrails: {
      containment: 72.1,
      csat: 8.6,
      fallback: 12.5,
      hallucination: 0.9
    },
    evalSuite: [
      { name: "Policy adherence", score: 94, status: "Pass" },
      { name: "Tone & empathy", score: 90, status: "Pass" },
      { name: "Safety guardrails", score: 100, status: "Pass" }
    ],
    routingMatrix: [
      { intent: "General Inquiry", model: "v4.3", tier: "All", traffic: "100%", failover: "Human" }
    ],
    status: "active",
    metrics: {
      conversations: 3120,
      avgResponseTime: 12.7,
      satisfaction: 0.86,
      escalationRate: 0.16,
      topIssues: [
        { name: "Shipping Delays", count: 680 },
        { name: "Order Status", count: 510 },
        { name: "Payment Inquiries", count: 340 }
      ]
    }
  },
  {
    id: "agent-cs-2",
    name: "Product Specialist Agent",
    model: "gpt-4o",
    description: "Specialized technical product advisor and compatibility expert",
    parameters: {
      temperature: 0.4,
      max_tokens: 220,
      top_p: 0.9,
      creativity: 0.50,
      responseSpeed: 0.75,
      empathy: 0.80,
      stability: 0.95
    },
    capabilities: [
      { id: "order_lookup", name: "Order Lookup", enabled: false },
      { id: "product_info", name: "Product Information", enabled: true },
      { id: "product_comparison", name: "Product Comparison", enabled: true },
      { id: "technical_support", name: "Technical Support", enabled: true }
    ],
    knowledgeBases: [
      { id: "kb-product-catalog", name: "Product Catalog", enabled: true },
      { id: "kb-product-specs", name: "Technical Specifications", enabled: true },
      { id: "kb-product-faq", name: "Product FAQs", enabled: true }
    ],
    escalationThresholds: {
      noAgentResponse: 120,
      customerSentiment: -0.60,
      refundValue: 10000,
      confidenceScore: 0.65,
      lowConfidence: 0.6,
      negativeSentiment: 0.4,
      responseTime: 15
    },
    guardrails: {
      containment: 81.3,
      csat: 9.1,
      fallback: 8.4,
      hallucination: 0.4
    },
    status: "active",
    metrics: {
      conversations: 1879,
      avgResponseTime: 14.2,
      satisfaction: 0.91,
      escalationRate: 0.08,
      topIssues: [
        { name: "Product Features", count: 542 },
        { name: "Compatibility", count: 389 },
        { name: "Technical Specs", count: 298 }
      ]
    }
  }
];

const initialKnowledgeBases = [
  {
    id: "kb-cs-general",
    name: "Customer Service Guidelines",
    description: "General customer service policies and standard operating procedures",
    documentCount: 45,
    lastUpdated: new Date("2025-09-15T14:30:00Z")
  },
  {
    id: "kb-product-catalog",
    name: "Product Catalog",
    description: "Complete product listings, technical specs, and pricing",
    documentCount: 1243,
    lastUpdated: new Date("2025-10-01T09:15:00Z")
  },
  {
    id: "kb-shipping-policy",
    name: "Shipping Policy",
    description: "Shipping carriers, delivery timelines, SLA targets, and delay protocols",
    documentCount: 18,
    lastUpdated: new Date("2025-08-22T11:45:00Z")
  },
  {
    id: "kb-return-policy",
    name: "Return Policy",
    description: "Return authorizations, inspection requirements, and refund tiers",
    documentCount: 24,
    lastUpdated: new Date("2025-09-05T16:20:00Z")
  }
];

const initialTemplates = [
  {
    id: "template-001",
    name: "Welcome new visitor",
    category: "Onboarding",
    title: "Say Hi to welcome new visitors!",
    content: "Hi <user name>! Welcome to <company name>. How may I be of help today?",
    variables: [
      { name: "user name", description: "Visitor or customer first name" },
      { name: "company name", description: "Company brand name" }
    ],
    channel: "Website",
    usesCount: 128,
    isStarred: true,
    createdBy: "supervisor-001",
    isShared: true,
    journey: "Onboarding",
    createdAt: new Date("2025-09-10T10:00:00Z"),
    updatedAt: new Date("2025-10-05T14:30:00Z")
  },
  {
    id: "template-002",
    name: "Product tour invite",
    category: "Onboarding",
    title: "Invite visitors to explore key features.",
    content: "Hi <user name>, thanks for checking out <company name>! Would you like a quick 2-minute tour of our key features?",
    variables: [
      { name: "user name", description: "Visitor first name" },
      { name: "company name", description: "Company brand name" }
    ],
    channel: "Messenger",
    usesCount: 84,
    isStarred: false,
    createdBy: "supervisor-001",
    isShared: true,
    journey: "Onboarding",
    createdAt: new Date("2025-09-15T11:00:00Z"),
    updatedAt: new Date("2025-09-15T11:00:00Z")
  },
  {
    id: "template-003",
    name: "Getting started checklist",
    category: "Onboarding",
    title: "Share a short first-session checklist.",
    content: "Hello <user name>, here is your quick-start checklist for <company name>:\n1. Complete your account profile\n2. Connect your store integration\n3. Review your first agent conversation.",
    variables: [
      { name: "user name", description: "Customer name" },
      { name: "company name", description: "Company name" }
    ],
    channel: "Email",
    usesCount: 61,
    isStarred: false,
    createdBy: "supervisor-002",
    isShared: true,
    journey: "Onboarding",
    createdAt: new Date("2025-09-20T14:00:00Z"),
    updatedAt: new Date("2025-09-20T14:00:00Z")
  },
  {
    id: "template-004",
    name: "Trial follow-up",
    category: "Onboarding",
    title: "Guide visitors after trial activation.",
    content: "Hi <user name>, I noticed your trial for <company name> was activated recently. Let me know if you would like me to walk through any specific features!",
    variables: [
      { name: "user name", description: "Visitor name" },
      { name: "company name", description: "Company name" }
    ],
    channel: "Mobile",
    usesCount: 61,
    isStarred: false,
    createdBy: "supervisor-001",
    isShared: false,
    journey: "Onboarding",
    createdAt: new Date("2025-09-25T16:00:00Z"),
    updatedAt: new Date("2025-09-25T16:00:00Z")
  },
  {
    id: "template-005",
    name: "Shipping Delay Apology",
    category: "Shipping",
    title: "Apologize for delayed package with courtesy compensation",
    content: "I apologize for the delay with your order #{{order_number}}. We are experiencing brief delays in our distribution center, but your package is expected to arrive by {{expected_date}}. As a courtesy for the inconvenience, I have added a $10 credit to your account.",
    variables: [
      { name: "order_number", description: "Customer's order number" },
      { name: "expected_date", description: "Expected delivery date" }
    ],
    channel: "Website",
    usesCount: 142,
    isStarred: true,
    createdBy: "supervisor-001",
    isShared: true,
    journey: "Transaction",
    createdAt: new Date("2025-10-05T14:30:00Z"),
    updatedAt: new Date("2025-10-05T14:30:00Z")
  },
  {
    id: "template-006",
    name: "Expedited Refund Override",
    category: "Refund",
    title: "Confirm supervisor approval for expedited customer refund",
    content: "Hi {{customer_name}} — I've reviewed the return evidence and approved an expedited refund of {{refund_amount}} to your original payment method. The standard review period has been waived.",
    variables: [
      { name: "customer_name", description: "Customer name" },
      { name: "refund_amount", description: "Approved refund amount" }
    ],
    channel: "Website",
    usesCount: 97,
    isStarred: true,
    createdBy: "supervisor-001",
    isShared: true,
    journey: "Transaction",
    createdAt: new Date("2025-10-08T09:15:00Z"),
    updatedAt: new Date("2025-10-08T09:15:00Z")
  }
];

const initialPresets = [
  {
    id: "preset-default",
    name: "Balanced Production Default",
    agentId: "agent-cs-3",
    description: "Standard balanced thresholds and parameters for production operations",
    parameters: {
      temperature: 0.3,
      max_tokens: 180,
      top_p: 0.68,
      creativity: 0.68,
      responseSpeed: 0.85,
      empathy: 0.92,
      stability: 0.82
    },
    escalationThresholds: {
      noAgentResponse: 90,
      customerSentiment: -0.55,
      refundValue: 5000,
      confidenceScore: 0.64
    }
  },
  {
    id: "preset-high-empathy",
    name: "High Empathy & Careful Escalation",
    agentId: "agent-cs-3",
    description: "Prioritizes customer sentiment with rapid escalation thresholds",
    parameters: {
      temperature: 0.45,
      max_tokens: 220,
      top_p: 0.75,
      creativity: 0.75,
      responseSpeed: 0.70,
      empathy: 0.98,
      stability: 0.85
    },
    escalationThresholds: {
      noAgentResponse: 60,
      customerSentiment: -0.40,
      refundValue: 3000,
      confidenceScore: 0.70
    }
  },
  {
    id: "preset-strict-compliance",
    name: "Strict Policy Compliance",
    agentId: "agent-cs-3",
    description: "Lowest temperature and strict threshold parameters for sensitive financial queues",
    parameters: {
      temperature: 0.1,
      max_tokens: 140,
      top_p: 0.50,
      creativity: 0.40,
      responseSpeed: 0.90,
      empathy: 0.80,
      stability: 0.98
    },
    escalationThresholds: {
      noAgentResponse: 45,
      customerSentiment: -0.30,
      refundValue: 2000,
      confidenceScore: 0.75
    }
  }
];

// Memory Storage Clones
let conversations = JSON.parse(JSON.stringify(initialConversations));
let agents = JSON.parse(JSON.stringify(initialAgents));
let knowledgeBases = JSON.parse(JSON.stringify(initialKnowledgeBases));
let templates = JSON.parse(JSON.stringify(initialTemplates));
let presets = JSON.parse(JSON.stringify(initialPresets));

module.exports = {
  getMongoActive,
  setMongoActive,
  conversations,
  agents,
  knowledgeBases,
  templates,
  presets,
  initialConversations,
  initialAgents,
  initialKnowledgeBases,
  initialTemplates,
  initialPresets
};

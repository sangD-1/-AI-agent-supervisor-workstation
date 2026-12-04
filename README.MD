# AI Agent Supervisor Workstation

A comprehensive, production-grade **Human-in-the-Loop (HITL) AI Operations Workstation** designed for human supervisors to monitor, intervene in, resolve, and continuously calibrate autonomous AI customer service agents in real time.

### 🔗 Live Deployment
- **Live App (Vercel):** [https://ai-agent-supervisor-workstation-three.vercel.app/](https://ai-agent-supervisor-workstation-three.vercel.app/)
- **Source Code (GitHub):** [https://github.com/sangD-1/-AI-agent-supervisor-workstation](https://github.com/sangD-1/-AI-agent-supervisor-workstation)

> **Note for Live Demo:** The backend is hosted on Render's free tier, which sleeps after 15 minutes of inactivity. If conversations or templates take ~30–50 seconds on the very first visit, wait a moment and refresh once the backend wakes up.

![Dashboard Preview](./testing/test-screenshots/dashboard.png)

---

## 1. Project Overview

As autonomous customer service AI agents handle high volumes of customer inquiries across enterprise support channels, human supervisors require a mission-critical workstation to oversee agent performance, intervene during critical escalations or policy exceptions, and govern model parameters in real time.

Key workspaces implemented in this application:
- **Agent Monitoring Dashboard:** Real-time visibility across queues, conversation volume, SLA exposure forecasts, agent metrics, critical signals, priority queue ranking, and live supervisor event stream.
- **Conversation Monitoring & Intervention Workspace:** Full message history, customer intelligence diagnostics, live risk factor analysis, co-pilot recommendation actions, real-time takeover and release back to AI with supervisor guidance notes, and interactive response composer.
- **Agent Configuration Control Room:** Complete parameter calibration (temperature, top-p, response speed, empathy, stability, max tokens), capability and knowledge domain toggles, configurable escalation thresholds, evaluation test suite, routing matrix, interactive simulation console with decision traces, and configuration preset management.
- **Response Template Governance & Usage:** Complete template library management (creation modal, category tagging, journey and channel taxonomy, variable substitution placeholders e.g. `<user name>`, `{{order_number}}`), and contextual template insertion directly into conversation threads.

---

## 2. Implemented Features

### A. Agent Monitoring Dashboard (`/`)
- **Top Metrics Strip:** Real-time statistics including Active Load, SLA at Risk, AI Containment (`73.4%`), Avg. Handle Time (`06:18`), and CSAT.
- **Server-Sent Events (SSE) Live Updates:** Streams live metric updates every 2 seconds via `/api/analytics/stream` using browser `EventSource` with graceful auto-reconnect and polling fallback.
- **Mobile-Responsive Architecture:** Adaptive layout supporting mobile viewports: stacked cards, responsive typography, horizontal scroll tables, and touch-friendly controls.
- **Volume & SLA Exposure Graph:** High-fidelity Recharts visualization tracking 5-minute resolution live conversation volume against forecast SLA breach exposure.
- **Queue Health Breakdown:** Dynamic progress gauges tracking breach probability across key support queues (Returns & refunds, Order tracking, Product support, Account access).
- **Critical Signals:** High-priority incident clusters needing supervisor action (SLA breach clusters, sentiment anomalies, agent degradation alerts).
- **Priority Conversation Queue:** Real-time table ranked by urgency, customer tier, and SLA risk score with instant takeover actions (`data-testid="conversation-list"`).
- **Live Supervisor Feed:** Streaming log of operational events (takeover approvals, policy gaps, template insertions, model routing updates) with auto-refresh.

### B. Conversation Monitoring & Intervention (`/conversation/:id`)
- **Tri-Pane Layout:** Left conversation navigation list, central conversational workspace, and right-hand customer intelligence panel.
- **Complete Message Thread:** Chronological message bubbles distinguishing Customer, AI Agent, and Supervisor speakers (`data-testid="message-list"`).
- **Take Over Action:** Instant takeover control transferring conversation authority from AI agent to supervisor with live status badges.
- **Return Control to AI:** Seamless handoff back to autonomous AI with modal for supervisor resolution guidance and notes.
- **Co-Pilot Recommendation Card:** AI-generated suggested actions based on policy, sentiment, and customer lifetime value (with 1-click approve/edit).
- **Voice Dictation (Web Speech API):** Microphone button next to the composer allows supervisors to speak responses. Spoken words are transcribed into the message composer for review/editing before sending, with clear listening indicators and fallback notifications for unsupported browsers.
- **Supervisor Response Composer:** Interactive reply box with Enter-to-send shortcut, Voice dictation, and integrated Response Template picker.
- **Customer Intelligence Card:** VIP tier, location, tenure, Lifetime Value (₹1.24L), total order history, return frequency, and real-time sentiment score.
- **Case Diagnostics:** Gauge signals contributing to risk (repeat contact rate, negative sentiment, policy exception frequency, churn propensity).
- **Supervisor Sticky Notes:** Interactive feedback notepad for logging operational takeaways.
- **Case Resolution & Real-Time Sync:** 1-click status update marking tickets as resolved, updating conversation list badges, header status banners, priority queue rows, and broadcasting `conversation_status_update` events over WebSockets.

### C. Agent Configuration & Control Room (`/agent-config`)
- **Behavior Calibration Form (`data-testid="agent-config-form"`):**
  - Continuous sliders for Creativity / Top-p, Response Speed, Empathy, Stability, Temperature (0.0 - 1.0), and Max Tokens (50 - 500).
- **Capability Toggles:** Dynamic enablement of Order Lookup, Return Processing, Refund Calculator, Shipping Calculator, and Discount Manager.
- **Knowledge Base Toggles:** Control over Customer Service Guidelines, Product Catalog, Shipping Policy, and Return Policy.
- **Escalation Policy Thresholds:** Precise configuration for No Agent Response time, Customer Sentiment floors, Maximum Autonomous Refund Values, and Minimum Confidence scores.
- **Preset Management:** Save custom configuration presets or load production presets (*Balanced Default*, *High Empathy & Careful*, *Strict Policy Compliance*).
- **Performance & Guardrails:** Historical containment rate, CSAT, fallback rate, and hallucination metrics.
- **Evaluation Suite:** Benchmark results across policy adherence, refund reasoning, tone, prompt injection defense, and knowledge freshness.
- **Routing Matrix:** Traffic split by intent, model version, and customer tier.
- **Simulation Console:** Live scenario testing console showing customer prompts, simulated model outputs, decision trace nodes, and rubric scores.

### D. Response Template Governance & In-Thread Variable Workflow (`/templates` & modal)
- **Template Governance Workspace:** Centralized workspace to view, search, filter, and audit all canned replies.
- **Categories & Taxonomy:** Full support for categories including *Shipping*, *Returns*, *Billing*, *Onboarding*, and *Support*, plus channel tags (*Website*, *Messenger*, *Email*, *Mobile*).
- **Team Sharing:** Toggle templates to be shared with team or kept personal.
- **Variable Syntax:** Strict support for `{{variable_name}}` placeholders (e.g. `{{customer_name}}`, `{{order_id}}`, `{{delivery_date}}`, `{{refund_amount}}`).
- **Dynamic Variable Form & Substitution:** When a template is selected in conversation view, dynamic input fields are automatically generated for each detected variable.
- **Validation Engine:** Enforces that required variables are filled before sending, with visual warnings if placeholders are unfilled.
- **Live Preview & Direct Sending:** Supervisors can preview the fully substituted message and either insert it into the composer or 1-click **Confirm & Send** directly to the customer.

---

## 3. Technology Stack

### Frontend
- **Framework:** React 18 with React Hooks
- **UI System:** Chakra UI 2.8 component library & custom theme
- **Icons:** React Icons (`fi` Feather collection)
- **Visualizations:** Recharts (responsive multi-line charting)
- **Routing:** React Router v6
- **Real-Time Communications:** Native WebSocket client with auto-reconnection and exponential backoff
- **HTTP Client:** Axios with centralized interceptors

### Backend
- **Runtime:** Node.js (v16+) with Express
- **Real-Time Engine:** `ws` WebSocket Server with channel subscriptions and live broadcasting
- **Data Architecture:** Dual-Engine Persistence:
  - Native MongoDB via Mongoose when connected
  - Instant In-Memory / JSON Fallback Store initialized with full seed dataset when running standalone
- **Mock Services:** Built-in Mock LLM Generator (`/api/llm/generate`), Sentiment Analyzer (`/api/llm/sentiment`), and Vector Knowledge Base Retrieval (`/api/vector`)
- **API Documentation:** Swagger UI Express (`/api-docs`)

---

## 4. Prerequisites

- **Node.js:** v16.0.0 or later (tested on Node v24.19.0)
- **npm:** v8.0.0 or later (tested on npm 11.17.0)
- *(Optional)* **Docker & Docker Compose:** If running in containerized mode with MongoDB and Qdrant

---

## 5. Installation & Setup Instructions

### Standalone Local Setup (Recommended & Tested)

#### Step 1: Install Backend Dependencies
```bash
cd backend-starter
npm install
```

#### Step 2: Install Frontend Dependencies
```bash
cd ../frontend-starter
npm install --legacy-peer-deps
```

#### Step 3: Install Testing Dependencies
```bash
cd ../testing
npm install
```

---

## 6. Environment Configuration

### Backend (`backend-starter/.env`)
```env
PORT=8080
MONGODB_URI=mongodb://localhost:27017/agent-supervisor
NODE_ENV=development
```
*Note: If MongoDB is not running locally, the backend automatically logs a friendly notice and switches to the built-in in-memory fallback store with full seed data. No manual configuration is required.*

### Frontend (`frontend-starter/.env`)
```env
REACT_APP_API_URL=http://localhost:8080
REACT_APP_WS_URL=ws://localhost:8080
```

---

## 7. Starting the Application

### Option A: Running with npm (Local Windows / Linux / macOS)

**Terminal 1 — Start the Backend Server:**
```bash
cd backend-starter
npm start
```
*The backend will be available at http://localhost:8080 (Health check: http://localhost:8080/health).*

**Terminal 2 — Start the Frontend Application:**
```bash
cd frontend-starter
npm start
```
*The workstation will automatically open at http://localhost:3000.*

### Option B: Running with Docker Compose
```bash
docker-compose up -d
```

---

## 8. Architecture & Deployment Overview

- **Production Hosting:** Frontend deployed on **Vercel** (`frontend-starter`, SPA routing configured via `vercel.json`) + Backend & WebSocket/SSE server deployed on **Render** (`backend-starter`).

```
                        ┌─────────────────────────────────────┐
                        │      Human Supervisor Browser       │
                        │    Vercel (Live) / localhost:3000   │
                        └───────────────┬─────────────────────┘
                                        │ HTTPS REST, SSE (/stream) & WS (wss://)
                                        ▼
                        ┌─────────────────────────────────────┐
                        │      Express & WS Backend Server     │
                        │    Render (Live) / localhost:8080   │
                        └───────┬─────────────────────┬───────┘
                                │                     │
            ┌───────────────────▼──┐               ┌──▼───────────────────┐
            │   Real MongoDB /     │               │   Mock LLM API &     │
            │ In-Memory Fallback   │               │ Vector Retrieval     │
            │ (Conversations,      │               │ (Simulated models,   │
            │  Agents, Templates,  │               │  Sentiment, Policy)  │
            │  Presets, Metrics)   │               └──────────────────────┘
            └──────────────────────┘
```

---

## 9. API & Service Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Server health check and database status |
| `GET` | `/api/conversations` | Paginated list of conversations with filters (`status`, `alertLevel`, `agentId`) |
| `GET` | `/api/conversations/:id` | Detailed conversation record with complete message history |
| `POST` | `/api/conversations/:id/messages` | Append message (Customer or Supervisor) & broadcast via WebSocket |
| `PATCH`| `/api/conversations/:id/status` | Update conversation status (`active`, `escalated`, `resolved`) |
| `POST` | `/api/conversations/:id/tags` | Add categorization tags to a conversation |
| `GET` | `/api/agents` | List all AI agents with parameters and metrics |
| `GET` | `/api/agents/:id` | Retrieve single agent configuration and guardrails |
| `PATCH`| `/api/agents/:id/config` | Update agent temperature, top-p, capabilities, and escalation limits |
| `GET` | `/api/agents/:id/metrics` | Retrieve agent resolution rate, CSAT, and top issues |
| `POST` | `/api/intervene` | Record human supervisor takeover & broadcast escalation event |
| `POST` | `/api/intervene/release` | Relinquish supervisor control back to AI with resolution notes |
| `GET` | `/api/templates` | Retrieve response templates with search and category filters |
| `POST` | `/api/templates` | Create response template with variable validation |
| `GET` | `/api/templates/:id` | Get individual response template |
| `PATCH`| `/api/templates/:id` | Update response template attributes |
| `DELETE`|`/api/templates/:id` | Delete a response template |
| `GET` | `/api/presets` | List saved configuration presets |
| `POST` | `/api/presets` | Save a new agent configuration preset |
| `GET` | `/api/analytics/overview` | Dashboard overview statistics, volume trends, and queue health |
| `GET` | `/api/analytics/stream` | Server-Sent Events (SSE) endpoint streaming live metrics every 2 seconds |
| `POST` | `/api/llm/generate` | Generate mock agent response for simulation or test prompt |
| `POST` | `/api/llm/sentiment` | Analyze sentiment polarity, intensity, and customer emotion |

---

## 10. Screenshots

| Conversation Intervention Workspace | Agent Configuration Control Room |
|---|---|
| ![Conversation Detail](./testing/test-screenshots/conversation-detail.png) | ![Agent Configuration](./testing/test-screenshots/agent-config.png) |

| Template Governance Workspace | Template Creation Modal |
|---|---|
| ![Templates UI](./testing/test-screenshots/templates-ui.png) | ![Templates Modal](./testing/test-screenshots/templates-ui-open.png) |

---

## 11. Automated Verification

The project includes an end-to-end automated testing suite verifying all API endpoints, WebSocket real-time delivery, and headless browser UI interactions.

To run the verification suite:
```bash
cd testing
node test-runner.js
```

**Verification Results:**
- **API Tests:** 8/8 Passed (Conversations, Agents, Single Detail, Messaging, Agent Config, Takeover, Release, Templates CRUD)
- **WebSocket Tests:** 2/2 Passed (Connection handshake, Event message handling)
- **UI Tests:** 4/4 Passed (Dashboard loading, Conversation detail & intervene button, Agent configuration & form elements, Response templates modal & selection)
- **Total Test Score:** **14/14 Passed (100% Success Rate)**

---

## 12. Known Limitations & Notes

- **Docker / Local MongoDB Availability:** When Docker is not installed on the host machine, the backend activates its built-in in-memory fallback store. All state (messages, interventions, configuration changes, new templates, presets) persists in process memory.
- **Simulated LLM:** The LLM and vector database responses use realistic rule-based heuristics and embeddings when external OpenAI/Together API keys are not provided.

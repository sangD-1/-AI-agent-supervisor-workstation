# Engineering Challenges & Solutions

This document details the critical technical and architectural challenges encountered during the development of the **AI Agent Supervisor Workstation**, along with the engineering strategies implemented to resolve them.

---

## 1. Local Environment Without Docker / MongoDB Daemon

### Challenge
The project is structured around a Docker Compose topology (`docker-compose.yaml`), supporting MongoDB on port 27017 and Qdrant on port 6333. In local environments without Docker Desktop or a standalone `mongod` background service, standard Mongoose connection attempts hang indefinitely, trigger unhandled connection timeout exceptions, and crash the Express backend server upon initialization.

### Solution
Engineered an **intelligent dual-persistence architecture** in `backend-starter/server.js` and `backend-starter/data/store.js`:
- Configured Mongoose to attempt connection with a resilient, fast-failing 2000ms timeout (`serverSelectionTimeoutMS: 2000`).
- If the MongoDB connection cannot be established within the timeout window, the system catches the error gracefully, issues an informative startup notice, and transparently switches to the high-performance in-memory fallback store (`store.js`).
- Seeded the fallback store with a complete, realistic dataset (conversations for *Elena Vasquez*, *Marcus Lee*, *Noah Williams*, *Ava Thompson*, *Oliver Chen*, *Alex Johnson*, *Morgan Smith*; agents *CSR-Returns*, *CSR-Identity*, *CSR-Logistics*, *CSR-Tech*, *CSR-Finance*; pre-populated response templates; and presets).
- All REST endpoints (`/api/conversations`, `/api/agents`, `/api/intervene`, `/api/templates`, `/api/analytics`) and WebSocket handlers interact with this universal data abstraction layer, ensuring 100% functionality with full state persistence during testing and demonstration.

---

## 2. Windows NTFS Case-Insensitive Filename Collision

### Challenge
The original frontend starter directory contained both `src/app.js` and `src/App.js`. While Unix-based filesystems treat these as two distinct files, the Windows NTFS filesystem is case-insensitive. When Webpack compiled the dependency graph from `src/index.js`, the case ambiguity caused Webpack to create an internal circular self-import loop.

This manifested at runtime in the browser as:
```
TypeError: Cannot access '__WEBPACK_DEFAULT_EXPORT__' before initialization
```
The entire React component tree failed to mount, leaving a blank white screen.

### Solution
- Standardized strictly on idiomatic React conventions by preserving `src/App.js` as the root application container.
- Cleanly removed the conflicting lowercase `src/app.js`.
- Reconciled all imports across `src/index.js` (`import App from './App';`) and ensured clean export semantics across all page modules.
- Re-verified Webpack compilation and hot reload functionality, which instantly succeeded with zero compilation errors.

---

## 3. Docker-Specific Hostname Resolution on Browser Clients

### Challenge
The default starter configuration hardcoded container-internal network hostnames in environment variables:
```
REACT_APP_API_URL=http://backend:8080
REACT_APP_WS_URL=ws://backend:8080
```
While this works within an internal Docker bridge network where `backend` is a known DNS alias, a browser running on the Windows host machine cannot resolve the `backend` domain name. Network calls failed immediately with `ERR_NAME_NOT_RESOLVED`, preventing API communication and causing WebSocket disconnections.

### Solution
- Updated `frontend-starter/.env` to point to `http://localhost:8080` and `ws://localhost:8080`.
- Built runtime defensive fallback resolution inside `src/api/index.js` and `src/context/WebSocketContext.js`:
  ```javascript
  const getApiUrl = () => {
    let url = process.env.REACT_APP_API_URL || 'http://localhost:8080';
    if (url.includes('backend:')) {
      url = url.replace('backend:', 'localhost:');
    }
    return url;
  };
  ```
- Added exponential backoff and automatic reconnect handlers in `WebSocketContext.js` so that temporary network interruptions or server restarts never break the supervisor's active session.

---

## 4. Dynamic Variable Placeholder Token Substitution

### Challenge
Customer service response templates must support variable placeholders (such as `<user name>`, `<company name>`, `{{order_number}}`, `{{refund_amount}}`). In simple implementations, templates are stored as static strings, leaving human supervisors with the tedious, error-prone task of manually finding, deleting, and replacing placeholders before sending replies to escalated customers.

### Solution
Implemented a comprehensive two-way token management engine:
1. **Token Recognition Engine:** Implemented a regex token parser `/(?:<([\w\s]+)>|\{\{([\w\s]+)\}\})/g` that automatically detects both angle bracket `<var>` and moustache `{{var}}` notations across all template bodies.
2. **Chip Insertion in Template Creator:** In `TemplateModal.js`, supervisors can click variable chips (`<user name>`, `<company name>`, `{{order_number}}`, etc.) to automatically insert properly formatted tokens at the active cursor position in the template textarea.
3. **Context-Aware Dynamic Resolution:** In `TemplateUsageModal.js` and within the active conversation composer, the system resolves tokens against the current conversation's customer profile (`customerName`, `customer.orderNumber`, `company`, `customer.amount`, etc.).
4. **Interactive Resolution Preview:** Supervisors see a live split view showing the raw template body with highlighted variable tags alongside the fully resolved, customer-personalized message ready for 1-click insertion into the reply composer.

---

## 5. Enterprise Supervisor Workstation UI/UX

### Challenge
Building an enterprise human-in-the-loop workstation required specialized card layouts, live SLA breach curves, risk indicators, and a tri-pane conversation workspace that go beyond standard generic dashboard templates.

### Solution
- Customized Chakra UI in `src/theme.js` with cohesive color palettes (`#382768`, `#48347e`), custom button styles, typography, card borders, badge semantics (purple for human supervisor, green for active AI, orange for warning, red for critical escalations), and sleek scrollbars.
- Recreated the Volume & SLA Exposure chart in `pages/Dashboard.js` using Recharts, rendering dual-line trend curves, custom tooltips, grid styling, and SLA breach threshold reference lines.
- Developed the tri-pane conversation interface in `pages/ConversationView.js` featuring conversation queue switcher on the left, chronological chat bubble stream with distinct speaker badges in the center, and comprehensive customer diagnostics/risk factor telemetry on the right.
- Implemented Co-Pilot Recommendation cards offering 1-click approvals for AI suggested resolutions (e.g. standard refund authorization, policy exception waivers).

---

## 6. End-to-End Automated Verification & Puppeteer Test Alignment

### Challenge
The automated testing suite (`testing/test-runner.js`) uses Puppeteer and Axios to validate:
- 8 REST API endpoints
- 2 WebSocket communication protocols
- 4 Headless browser UI user journeys (Dashboard, Conversation detail, Agent configuration, and Response templates modal)

During initial browser test execution, Puppeteer required specific `data-testid` attributes and specific DOM selectors (e.g., `data-testid="conversation-list"`, `data-testid="message-list"`, `data-testid="agent-config-form"`). Missing elements or unhandled UI exceptions would trigger Puppeteer timeouts and fail the test run.

### Solution
- Instrumented all core components (`Dashboard.js`, `ConversationView.js`, `AgentConfig.js`, `TemplateManagement.js`) with the exact `data-testid` attributes expected by the test runner.
- Resolved any missing icon imports (such as Chakra's `Icon` component in `AgentConfig.js`).
- Executed `node test-runner.js` against the running stack and confirmed **14/14 tests passing (100% pass rate)** with zero failures or console errors, automatically generating timestamped visual screenshots in `testing/test-screenshots/`.

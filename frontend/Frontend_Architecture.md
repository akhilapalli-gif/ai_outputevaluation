# Confidence Lens: Detailed Frontend Architecture

This document provides a detailed, phase-wise implementation architecture for the Confidence Lens frontend, reflecting the currently implemented logic across the React application.

## Technology Stack
- **Framework**: React (Functional Components, Hooks)
- **Styling**: Tailwind CSS 
- **State Management**: Zustand (`useLensStore` for global lens state) and local React State for UI interactions
- **Markdown Rendering**: `react-markdown` with `rehype-raw` and custom syntax highlighting components.
- **Network**: Fetch API (Server-Sent Events / SSE for streaming responses)

---

## Phase 1: Core Components & Layout

- **1.1 Interactive Prototype Walkthrough**
  - An accordion-style right sidebar (`<WalkthroughAccordion />`) provides contextual click-through steps for the user to understand the Confidence Lens pipeline without disrupting the main chat flow.
- **1.2 Core Lens Components**
  - `<StakesPill />`: A correctable badge relocated to the top of the AI's response block (header). It displays the inferred stakes level (Low/Medium/High). Clicking it opens a dropdown to manually adjust the stakes.
  - `<LensPanel />`: The main container appended to the final AI message once the analysis completes. It summarizes all flagged items and expands to reveal specific actionable claims.
  - `<MarkerTooltip />`: Handles hover interactions for inline markers (🟡 Verify, 🔵 Assumption, ⚪ Missing). It cross-references the `exact_quote` from the backend to correctly inject marker pills immediately adjacent to their corresponding substrings in both normal paragraphs and code blocks.
  - `<MarkdownMessage />`: A highly customized markdown renderer that splits content into code and non-code segments, parsing the raw text against the backend's `claim_text` fields to inject HTML marker spans.

---

## Phase 2: State Management & Marker Injection

- **2.1 Global Store Design (`useLensStore`)**
  - Manages the current `stakesLevel` (`none`, `low`, `medium`, `high`).
  - Manages the `lensStatus` (`idle`, `analyzing`, `complete`, `failed`).
  - Stores the parsed `lensMarkers` object containing the array of `verify_worthy`, `assumptions`, and `missing_info` claims.
  - Manages the power-user toggle (`lensEnabled`) via keyboard shortcut (`⌘⇧L`).
- **2.2 Stake Level Conditional Rendering (Graceful Degradation)**
  - **High/Medium Stakes**: The full `<LensPanel />` and inline markers are rendered.
  - **Low Stakes**: The heavy analysis is bypassed to reduce cognitive overload. Instead of the full panel, a discrete footer icon (`"○ Lens skipped — low-stakes prompt, no annotations added"`) is rendered at the bottom of the response.
- **2.3 Marker Type Injection Pipeline**
  - The backend generates specific `claim_text` (exact quotes) for all marker types.
  - The frontend's `inject()` utility splits the raw markdown strings using these exact quotes and wraps them in custom `<span class="lens-marker">` elements.
  - Code blocks parse line-by-line using custom `CodeNode` renderers to attach left-border color strips matching the marker types.

---

## Phase 3: Integration with FastAPI Streaming

- **3.1 SSE Consumption Pipeline**
  - The application connects to `/api/v1/generation/stream` using the Fetch API reader.
  - `"text"` events append content continuously to the chat bubble.
  - `"stakes"` events arrive early to immediately render the `<StakesPill />` header.
  - `"lens_markers"` events arrive last, populate the `useLensStore`, and trigger the `<LensPanel />` fade-in.
- **3.2 Dynamic Stake Re-evaluation (`/re-evaluate-stakes`)**
  - When a user manually corrects the stakes level via the `<StakesPill />`, it triggers an asynchronous POST request.
  - If upgraded to "High", the backend re-runs the confidence pass with an aggressive threshold (`-50.0`) to pull in more claims. 
  - The frontend seamlessly patches the new markers into the active response without regenerating the entire chat payload.

---

## Phase 4: Action Handlers & Verifications

- **4.1 "Verify" Actions**
  - Clicking "Verify" on a high-impact claim in the `<LensPanel />` opens a `<VerifyModal />` component, simulating a secondary agentic research pass or documentation retrieval.
- **4.2 "Address verify-worthy items" Workflow**
  - An "Address" button inside the `<LensPanel />` extracts all flagged `claim_text` items.
  - It automatically formats a follow-up prompt (`"Please fix these flagged items: [List]"`) and dispatches it via the main `sendMessage` pipeline to trigger an native follow-up turn.

---

## Phase 5: Deployment
**Goal**: Deploy the frontend application.

- **5.1 Vercel Deployment**
  - The frontend application will be deployed in Vercel.

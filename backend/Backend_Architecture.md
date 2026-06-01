# Confidence Lens: Detailed Backend Architecture

This document provides a detailed, phase-wise implementation plan for the Confidence Lens backend, heavily utilizing the chosen technology stack.

## Technology Stack
- **Language**: Python 3.10+
- **Framework**: FastAPI (for high-performance async REST & Streaming APIs)
- **LLM Orchestration**: LangChain (for prompt chaining, concurrent LLM calls, and structured output parsing)
- **LLM Provider**: Groq API (using latest models like Llama 3 for ultra-low latency inference)
- **Data Validation**: Pydantic (v2)

---

## Phase 1: Foundation, Data Models & FastAPI Setup
**Goal**: Establish the base FastAPI project, routing, and Pydantic schemas.

- **1.1 Project Structure & Routing**
  - Initialize the FastAPI application with CORS middleware configured for the React frontend.
  - Setup modular routers: `/api/v1/generation` (streaming chat), `/api/v1/telemetry` (event logging), and `/api/v1/stakes` (standalone classification).
- **1.2 Pydantic Data Models**
  - **Stakes Classifier Models**: `StakesRequest` (prompt context history), `StakesResponse` (`stakes_level`, `domain`, `reversibility`).
  - **Marker Models**: Detailed schemas for `VerifyWorthyClaim`, `Assumption`, `MissingInfo`, and `Contradiction` (including reason strings, source citations, and confidence scores).
  - **Telemetry Models**: `TelemetryEvent` encompassing event type, metadata, user ID, and timestamp.
- **1.3 LangChain & Groq Initialization**
  - Setup `ChatGroq` client instances.
  - Implement health-check endpoints and robust error handling for API limits or timeouts.

---

## Phase 2: Core ML Services & LangChain Integration
**Goal**: Build the independent AI services using LangChain abstractions.

- **2.1 Stakes Classifier Service**
  - **Implementation**: Create a LangChain `LLMChain` with a specialized prompt template to infer stakes from the conversation history.
  - **Latency Optimization**: Leverage Groq's high-speed inference to hit the \~50ms target.
  - **Fallback Logic**: Wrap the LangChain call in a try/except block. If it fails or times out, immediately default to returning a "medium" stakes `StakesResponse`.
- **2.2 Secondary Confidence Pass Engine**
  - **Claim Extraction**: Use LangChain's `PydanticOutputParser` to reliably extract structured atomic claims from the generated text.
  - **Scoring Module**: Implement the custom algorithm (`Internal Confidence Delta` $\times$ `Downstream Impact`).
  - **Self-Consistency via Async**: Use `asyncio.gather` with LangChain's async methods (`agenerate`) to run $N$ parallel low-temperature Groq calls to measure claim variance.
  - **Constraint Enforcement**: Apply strict Python-level filtering on the structured outputs to cap Verify-worthy markers at a maximum of 3 before sending to the client.

---

## Phase 3: Streaming Orchestration API
**Goal**: Wire services into the core generation API to stream text while processing the Lens concurrently.

- **3.1 FastAPI StreamingEndpoint**
  - Implement a `StreamingResponse` endpoint in FastAPI.
  - **Concurrent Execution**: Use `asyncio.create_task()` to kick off the Secondary Confidence Pass in the background while the primary LangChain stream yields text tokens to the user.
- **3.2 Server-Sent Events (SSE) Payload Design**
  - Format the stream to differentiate payloads:
    - Text chunks: `{"type": "text", "content": "..."}`
    - Lens markers (emitted once the background task finishes): `{"type": "lens_markers", "data": [...]}`
- **3.3 Action Endpoints**
  - Implement `/api/v1/actions/address-markers`. This endpoint receives flagged items and uses a LangChain agent/chain to generate a follow-up response highlighting code/text diffs.

---

## Phase 4: Beta Testing & Infrastructure
**Goal**: Rigorously test latency, concurrent load, and ML calibration before GA.

- **4.1 Async Testing Suite**
  - Setup `pytest-asyncio` for testing the FastAPI endpoints.
  - Use mocking libraries to simulate Groq API responses, ensuring the fallback mechanisms and latency budgets (+1.5–3.0s for the secondary pass) hold under simulated load.
- **4.2 Domain Refinement (Coding Beta)**
  - Tune LangChain prompts specifically for the coding domain (e.g., instructing the extraction parser to treat API signatures and versions as high-impact).

---

## Phase 5: Calibration Engine & Data Feedback Loop
**Goal**: Persist telemetry and implement user calibration features.

- **5.1 Database Integration**
  - Integrate an ORM (like SQLAlchemy) and a database (PostgreSQL) to store the telemetry events efficiently.
- **5.2 Online Learning Data Pipeline**
  - Create a cron job or background script to extract `lens_stakes_corrected` events to fine-tune or adjust the Stakes Classifier prompt over time.
- **5.3 Calibration Coach Engine**
  - Implement background logic to aggregate a user's stats (e.g., flags skipped vs real errors) and trigger a payload to show the Calibration Toast when thresholds are met.

---

## Phase 6: Deployment
**Goal**: Deploy the backend application to a production environment.

- **6.1 Render Deployment**
  - The backend will be deployed using Render, a cloud platform optimized for modern web services.
  - A `render.yaml` Blueprint is used for automated deployments directly from GitHub.

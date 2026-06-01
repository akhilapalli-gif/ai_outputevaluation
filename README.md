
# Confidence Lens: AI Output Evaluation

## 1. Project Overview
Confidence Lens is an advanced AI output evaluation system designed to dynamically assess the confidence, stakes, and factual reliability of AI-generated content in real-time. By applying a secondary "confidence pass" alongside the primary LLM generation, the system highlights potential assumptions, missing information, and verify-worthy claims directly within the chat interface. It acts as an interactive safety net, adjusting its scrutiny based on the inferred stakes of the user's prompt (e.g., high-stakes coding queries vs. low-stakes general chatter).

## 2. Technology Stack
The project is built using a modern, decoupled architecture separated into a fast asynchronous backend and a reactive frontend.

**Frontend (Deployed on Vercel):**
- **Framework**: React (Vite)
- **Styling**: Tailwind CSS
- **State Management**: Zustand (for global lens and chat state)
- **Markdown Parsing**: `react-markdown` with custom marker injection plugins

**Backend (Deployed on Render):**
- **Framework**: FastAPI (Python 3.10+)
- **LLM Orchestration**: LangChain (for prompt chaining, structured extraction, and streaming)
- **Model Provider**: Groq API (utilizing Llama 3 for ultra-low latency inference)
- **Data Validation**: Pydantic v2
- **Testing**: Pytest with Asyncio support

## 3. How to Test the Project

### Automated Testing (Backend)
The backend includes a comprehensive `pytest` suite for its infrastructure and ML orchestration phases. 
To run the tests, activate your virtual environment and execute pytest from the backend root directory while specifying the source path:

```bash
cd backend
source venv/bin/activate  # Or your respective virtual environment activation command
PYTHONPATH=src pytest src/Phase4_Infrastructure
```

### Manual Testing
1. **Start the Backend Server**:
   ```bash
   cd backend
   source venv/bin/activate
   PYTHONPATH=src uvicorn Phase1_Foundation.main:app --reload --port 8000
   ```
2. **Start the Frontend Development Server**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. **Verify the UI**: Open the local frontend URL (usually `http://localhost:5173`) and send a prompt (e.g., "Write a python script to delete a database"). You should see the backend stream the response while asynchronously evaluating the stakes and appending the Confidence Lens markers.

## 4. System Diagram

Below is the architectural flow of the Confidence Lens pipeline:

```mermaid
sequenceDiagram
    participant User
    participant Frontend as React Frontend
    participant FastAPI as Backend (FastAPI)
    participant GroqLLM as Groq API (Llama 3)
    participant Stakes as Stakes Classifier
    participant Pass as Secondary Confidence Pass

    User->>Frontend: Sends Prompt
    Frontend->>FastAPI: POST /api/v1/generation/stream
    
    par Asynchronous Processing
        FastAPI->>GroqLLM: Start Primary Streaming Generation
        FastAPI->>Stakes: Classify prompt stakes (Low/Med/High)
    end
    
    Stakes-->>FastAPI: Returns Stakes Level
    FastAPI-->>Frontend: Stream SSE (type: "stakes")
    
    GroqLLM-->>FastAPI: Yield text chunks
    FastAPI-->>Frontend: Stream SSE (type: "text")
    
    opt If Stakes >= Medium
        FastAPI->>Pass: Trigger Confidence Pass on generated text
        Pass->>GroqLLM: Extract Claims & Score Confidence
        Pass-->>FastAPI: Returns verify-worthy markers, assumptions
        FastAPI-->>Frontend: Stream SSE (type: "lens_markers")
    end
    
    Frontend-->>User: Renders LensPanel & Inline Highlights
```


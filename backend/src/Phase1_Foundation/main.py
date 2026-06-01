from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

# Import routers
from Phase1_Foundation.generation import router as generation_router
from Phase1_Foundation.stakes import router as stakes_router
from Phase1_Foundation.telemetry import router as telemetry_router

from Phase2_ML_Services.groq_client import check_health

app = FastAPI(
    title="Confidence Lens API",
    description="Backend services for the Confidence Lens stakes-aware annotation layer.",
    version="1.0.0"
)

import os

# Configure CORS for React frontend (local dev and Vercel production)
origins = [
    "http://localhost:3000",
    "http://localhost:5173",
]
frontend_url = os.getenv("FRONTEND_URL")
if frontend_url:
    origins.append(frontend_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(generation_router)
app.include_router(stakes_router)
app.include_router(telemetry_router)

@app.get("/")
async def root():
    return {"message": "Welcome to the Confidence Lens API. Access /docs for swagger UI."}

@app.get("/health")
async def health_check():
    """
    Verifies that the backend is up and can connect to the Groq LLM API.
    """
    groq_ok = await check_health()
    if not groq_ok:
        raise HTTPException(status_code=503, detail="Groq API connection failed.")
    return {"status": "healthy", "groq_api": "connected"}

# To run the app locally:
# uvicorn main:app --reload --port 8000

from fastapi import APIRouter, HTTPException
from typing import Dict, Any
from pydantic import BaseModel, Field
from sse_starlette.sse import EventSourceResponse

from Phase3_Orchestration.orchestration import stream_generation_with_lens, address_markers_async
from Phase3_Orchestration.confidence_pass import run_confidence_pass_async

router = APIRouter(prefix="/api/v1/generation", tags=["generation"])

class GenerationRequest(BaseModel):
    prompt: str = Field(..., description="User prompt to respond to")
    history: list = Field(default_factory=list, description="Conversation history")

class AddressMarkersRequest(BaseModel):
    prompt: str = Field(..., description="Original user prompt")
    flagged_claims: list = Field(..., description="List of VerifyWorthyClaim dicts to address")

class ReEvaluateStakesRequest(BaseModel):
    prompt: str = Field(..., description="Original user prompt")
    generated_text: str = Field(..., description="The generated response text")
    new_stakes_level: str = Field(..., description="The new stakes level chosen by the user")

@router.post("/stream")
async def stream_generation(request: GenerationRequest):
    """
    Endpoint for streaming the primary chat response and 
    concurrently executing the secondary confidence pass.
    Yields Server-Sent Events (SSE).
    """
    return EventSourceResponse(stream_generation_with_lens(request.prompt, request.history))

@router.post("/actions/address-markers")
async def address_markers(request: AddressMarkersRequest):
    """
    Endpoint to trigger a follow-up turn addressing specific flagged markers.
    """
    try:
        response_text = await address_markers_async(request.prompt, request.flagged_claims)
        return {"response": response_text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/re-evaluate-stakes")
async def re_evaluate_stakes(request: ReEvaluateStakesRequest):
    try:
        # Aggressive threshold for high stakes
        threshold = -50.0 if request.new_stakes_level.lower() == 'high' else 0.0
        
        result = await run_confidence_pass_async(request.prompt, request.generated_text, threshold)
        return result.model_dump()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

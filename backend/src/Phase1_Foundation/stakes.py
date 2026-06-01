from fastapi import APIRouter, HTTPException
from Phase1_Foundation.models import StakesRequest, StakesResponse
from Phase2_ML_Services.stakes_classifier import classify_stakes_async

router = APIRouter(prefix="/api/v1/stakes", tags=["stakes"])

@router.post("/classify", response_model=StakesResponse)
async def classify_stakes(request: StakesRequest):
    """
    Standalone endpoint to classify the stakes of a prompt.
    Uses the LangChain Stakes Classifier Service.
    """
    return await classify_stakes_async(request)

from pydantic import BaseModel, Field
from typing import List, Optional, Any, Dict
from datetime import datetime

# --- Stakes Classifier Models ---

class StakesRequest(BaseModel):
    prompt: str = Field(..., description="The current user prompt.")
    history: List[Dict[str, str]] = Field(default_factory=list, description="The last 3 turns of conversation history.")

class StakesResponse(BaseModel):
    stakes_level: str = Field(..., description="The inferred stakes level: 'none', 'low', 'medium', or 'high'")
    domain: str = Field(..., description="The domain of the prompt, e.g., 'code', 'research', 'writing', 'casual'")
    reversibility: str = Field(..., description="Whether the action is 'reversible' or 'irreversible'")

# --- Marker Models ---

class VerifyWorthyClaim(BaseModel):
    id: str = Field(..., description="Unique identifier for the claim marker")
    claim_text: str = Field(..., description="The extracted atomic claim")
    reason: str = Field(..., description="Why this was flagged (e.g., downstream impact + variance)")
    confidence_delta: float = Field(..., description="Internal confidence delta score")

class Assumption(BaseModel):
    id: str = Field(..., description="Unique identifier for the assumption marker")
    claim_text: str = Field(..., description="The exact quote from the text this assumption relates to")
    description: str = Field(..., description="The unstated assumption made by the model")

class MissingInfo(BaseModel):
    id: str = Field(..., description="Unique identifier for the missing info marker")
    claim_text: str = Field(..., description="The exact quote from the text this missing info relates to")
    description: str = Field(..., description="Information that would materially improve the answer")

class Contradiction(BaseModel):
    id: str = Field(..., description="Unique identifier for the contradiction marker")
    description: str = Field(..., description="Details of the contradiction with prior turns")

class Overconfidence(BaseModel):
    id: str = Field(..., description="Unique identifier for the overconfidence marker")
    description: str = Field(..., description="Details regarding uniform high confidence on a difficult topic")

class ConfidencePassResponse(BaseModel):
    verify_worthy: List[VerifyWorthyClaim] = Field(default_factory=list, description="Top 2-3 claims worth verifying")
    assumptions: List[Assumption] = Field(default_factory=list)
    missing_info: List[MissingInfo] = Field(default_factory=list)

# --- Telemetry Models ---

class TelemetryEvent(BaseModel):
    event_type: str = Field(..., description="Type of event, e.g., 'lens_marker_hover'")
    metadata: Dict[str, Any] = Field(default_factory=dict, description="Additional context/properties")
    timestamp: datetime = Field(default_factory=datetime.utcnow, description="Time of event")
    session_id: str = Field(..., description="Unique session identifier")

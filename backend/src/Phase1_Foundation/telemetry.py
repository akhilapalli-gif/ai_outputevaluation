from fastapi import APIRouter
from Phase1_Foundation.models import TelemetryEvent

router = APIRouter(prefix="/api/v1/telemetry", tags=["telemetry"])

@router.post("/log")
async def log_event(event: TelemetryEvent):
    """
    Endpoint to receive and process telemetry events from the frontend.
    """
    # Phase 1: Just print to console. Phase 5 will persist to DB.
    print(f"Received telemetry event: {event.event_type} - Session: {event.session_id}")
    return {"status": "recorded"}

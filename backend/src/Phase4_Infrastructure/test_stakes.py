import pytest
from httpx import AsyncClient, ASGITransport
from unittest.mock import patch, AsyncMock

from Phase1_Foundation.main import app
from Phase1_Foundation.models import StakesResponse

@pytest.mark.asyncio
async def test_classify_stakes_success():
    """Test the stakes endpoint returns a parsed response when the LLM succeeds."""
    mock_response = StakesResponse(stakes_level="high", domain="code", reversibility="irreversible")
    
    with patch("Phase2_ML_Services.stakes_classifier.classify_stakes_async", new_callable=AsyncMock) as mock_classify:
        mock_classify.return_value = mock_response
        
        async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
            response = await ac.post("/api/v1/stakes/classify", json={
                "prompt": "Drop the DB",
                "history": []
            })
        
        assert response.status_code == 200
        data = response.json()
        assert data["stakes_level"] == "high"
        assert data["domain"] == "code"

@pytest.mark.asyncio
async def test_classify_stakes_fallback():
    """Test the stakes fallback mechanism if the LLM or API fails."""
    # We patch the internal chain invocation to simulate a Groq API failure
    with patch("Phase2_ML_Services.stakes_classifier.PromptTemplate") as mock_template:
        # Just mock get_groq_client to raise an exception
        with patch("Phase2_ML_Services.stakes_classifier.get_groq_client", side_effect=Exception("API Down")):
            async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
                response = await ac.post("/api/v1/stakes/classify", json={
                    "prompt": "Hello",
                    "history": []
                })
            
            assert response.status_code == 200
            data = response.json()
            assert data["stakes_level"] == "medium" # Fallback value
            assert data["domain"] == "unknown"

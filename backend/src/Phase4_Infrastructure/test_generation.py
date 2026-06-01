import pytest
import json
from httpx import AsyncClient, ASGITransport
from unittest.mock import patch, AsyncMock
from typing import AsyncGenerator

from Phase1_Foundation.main import app

@pytest.mark.asyncio
async def test_generation_stream():
    """Test the orchestration stream yields text followed by markers."""
    
    # We will mock the stream_generation_with_lens generator entirely to test the endpoint,
    # or mock the internal LLM streams to test the orchestration. Let's test the endpoint response format.
    
    async def mock_stream(*args, **kwargs) -> AsyncGenerator[dict, None]:
        yield {"event": "message", "data": json.dumps({"type": "text", "content": "Hello "})}
        yield {"event": "message", "data": json.dumps({"type": "text", "content": "World"})}
        yield {"event": "message", "data": json.dumps({"type": "status", "content": "Analysing..."})}
        yield {"event": "message", "data": json.dumps({"type": "lens_markers", "data": {"verify_worthy": []}})}
    
    with patch("Phase1_Foundation.generation.stream_generation_with_lens", side_effect=mock_stream):
        async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
            async with ac.stream("POST", "/api/v1/generation/stream", json={"prompt": "Hi", "history": []}) as response:
                assert response.status_code == 200
                lines = []
                async for line in response.aiter_lines():
                    if line.startswith("data: "):
                        lines.append(json.loads(line[6:]))
                
                assert len(lines) == 4
                assert lines[0]["type"] == "text"
                assert lines[2]["type"] == "status"
                assert lines[3]["type"] == "lens_markers"
